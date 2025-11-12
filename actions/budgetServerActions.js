"use server"

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

export async function getCurrentBudget(accountId) {
    try {
        const {userId} = await auth();
        if(!userId) throw Error("Unauthorized")
        const user = await db.user.findUnique({
            where: {
                clerkUserId: userId
            }
        });
    
        if(!user) {
            throw new Error("User Not Found")
        }

        const budget = await db.budget.findFirst({
            where: {
                userId: user.id
            }
        })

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
                userId: user.id,
                type:"EXPENSE",
                date: {
                    gte: startOfMonth,
                    lte: endOfMonth
                },
                accountId
            },
            _sum:{
                amount: true
            }
        })

        return {
            budget: budget ? {...budget, amount: Number(budget.amount)} : null, 
            currentExpenses: expenses._sum.amount ? Number(expenses._sum.amount) : 0
        }

    } catch(error) {
        console.error("Error fetching budget", error)
        throw error
    }
}

export async function updateBudget(amount) {
    try {
        const {userId} = await auth();
        if(!userId) throw Error("Unauthorized")
        const user = await db.user.findUnique({
            where: {
                clerkUserId: userId
            }
        });
    
        if(!user) {
            throw new Error("User Not Found")
        }

        const budget = await db.budget.upsert({
            where: {
                userId: user.id
            },
            update:{
                amount
            },
            create: {
                userId: user.id,
                amount
            }
        })

        revalidatePath("/dashboard")
        return {
            success:true, 
            data: {...budget, amount: Number(budget.amount)}
        }

    } catch(error) {
        console.error("Error updating budget")
        return {
            success:false, 
            error: error.message
        }
    }
}