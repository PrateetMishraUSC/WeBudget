import { sendEmail } from "@/actions/send-email";
import { db } from "../prisma";
import { inngest } from "./client";
import EmailTemplate from "@/emails/template";

function isTransactionDue(transaction) {
    if(transaction.lastProcessed) {
        return true
    }

    const today = new Date()
    const nextDueDate = new Date(transaction.nextRecurringDate)

    return nextDueDate <= today
}

function calculateNextRecurringDate(startDate, interval) {
    const date = new Date(startDate)

    switch(interval) {
        case "DAILY":
            date.setDate(date.getDate()+1)
            break
        case "WEEKLY":
            date.setDate(date.getDate()+7)
            break
        case "MONTHLY":
            date.setMonth(date.getMonth()+1)
            break
        case "YEARLY":
            date.setFullYear(date.getFullYear()+1)
            break
    }

    return date

}

export const CheckBudgetAlert = inngest.createFunction(
  { id: "Check Budget Alert" },
  { cron: "0 */6 * * *" },
  async ({ step }) => {
    const budgets = await step.run("fetch-budget", async ()=>{
        return await db.budget.findMany({
            include: {                              // this is basically sql joins where we want to include users data with thier respective accounts. 
                user: {
                    include: {
                        accounts: {
                            where: {
                                isDefault: true
                            }
                        }
                    }
                }
            }
        })
    })

    for(const budget of budgets) {
        const defaultAccount = budget.user.accounts[0]
        if(!defaultAccount) {
            continue
        }

        await step.run(`Check Budget-${budget.id}`, async()=>{

            const currentDate = new Date()
            const startOfMonth = new Date(
                currentDate.getFullYear(),
                currentDate.getMonth(),
                1
            )
            const endOfMonth = new Date(
                currentDate.getFullYear(),
                currentDate.getMonth() + 1,
                0
            )

            const expenses = await db.transaction.aggregate({
                where:{
                    userId: budget.userId,
                    accountId: defaultAccount.id,
                    type: "EXPENSE",
                    date: {
                        gte: startOfMonth,
                        lte: endOfMonth
                    }
                }, 
                _sum: {
                    amount: true
                }
            })

            const totalExpenses = expenses._sum.amount?.toNumber() || 0
            const budgetAmount = Number(budget.amount)
            const percentageUsed = (totalExpenses/budgetAmount) * 100

            if(percentageUsed >= 80 && (!budget.lastAlertSent || isNewMonth(new Date(budget.lastAlertSent), new Date()))) {
                //send email (react email package)
                await sendEmail({
                    to: budget.user.email,
                    subject: `Budget Alert for ${defaultAccount.name}`,
                    react: EmailTemplate({
                        userName: budget.user.name,
                        type: "budget-alert",
                        data: {
                            percentageUsed,
                            budgetAmount: parseInt(budgetAmount).toFixed(2),
                            totalExpenses: parseInt(totalExpenses).toFixed(2),
                            accountName: defaultAccount.name
                        }
                    })
                })
                //update lastAlertSent 
                await db.budget.update({
                    where: {
                        id: budget.id
                    },
                    data: {
                        lastAlertSent: new Date()
                    }
                })
            }
        })
    }

  },
);

function isNewMonth(lastAlertDate, currentDate) {
    return (
        lastAlertDate.getMonth() !== currentDate.getMonth() || 
        lastAlertDate.getFullYear() !== currentDate.getFullYear()
    )
}

export const triggerRecurringTransactions = inngest.createFunction(
    {
        id: "trigger-recurring-functions",
        name: "Trigger Recurring Functions"
    },
    {cron: "0 0 * * *"},
    async({step}) => {
        // fetching all due recurring transactions
        const recurringTransactions = await step.run(
            "fetch-recurring-transactions",
            async() => {
                return await db.transaction.findMany({
                    where: {
                        isRecurring: true,
                        status: "COMPLETED",
                        OR: [
                            {lastProcessed: null},
                            {nextRecurringDate: {lte: new Date()}}
                        ]
                    }
                })
            }
        )
        //creating events for each transactions
        if(recurringTransactions.length > 0) {
            const events = recurringTransactions.map((transaction)=>({
                name: "transaction.recurring.process",
                data: {transactionId: transaction.id, userId: transaction.userId}
            }))

            //sending those transactions to inngest to get processed
            await inngest.send(events)
        }

        //returning the total number of recurring transactions which were triggered
        return {
            triggered: recurringTransactions.length
        }
    }
)

export const processTriggeredTransactions = inngest.createFunction(
    {
        id: "process-recurring-transactions",
        throttle: {
            limit: 10,
            period: "1m",
            key: "event.data.userId"
        }
    },
    {event: "transaction.recurring.process"},
    async({event, step}) => {
        if(!event?.data?.transactionId || !event?.data?.userId ) {
            console.error("Invalid user data", event)
            return {
                error: "Missing required event data"
            }
        }
        await step.run("processs-transaction",async()=>{
            const transaction = await db.transaction.findUnique({
                where: {
                    userId: event.data.userId,
                    id: event.data.transactionId
                },
                include: {
                    account: true
                }
            })

            if(!transaction || isTransactionDue(transaction)) return

            await db.$transaction(async(tx)=> {
                await tx.transaction.create({
                    data: {
                        type: transaction.type,
                        amount: transaction.amount,
                        description: `${transaction.description} (Recurring)`,
                        date: new Date(),
                        category: transaction.category,
                        userId: transaction.userId,
                        accountId: transaction.accountId,
                        isRecurring: false
                    }
                })

                const balanceChange = transaction.type === "EXPENSE" ? (
                    -transaction.amount.toNumber()
                ) : (
                    transaction.amount.toNumber()
                )

                await tx.account.update({
                    where: {
                        id: transaction.accountId
                    },
                    data: {
                        balance: {
                            increment: balanceChange
                        }
                    } 
                })

                await tx.transaction.update({
                    where: {
                        id: transaction.id
                    },
                    data: {
                        lastProcessed: new Date(),
                        nextRecurringDate: calculateNextRecurringDate(new Date(), transaction.recurringInterval)
                    }
                })
            })
        })
    }
)