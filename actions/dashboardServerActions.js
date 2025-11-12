"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

const serializeTransaction = (obj) =>{
    const serialized = {...obj}
    if(obj.balance) {
        serialized.balance = obj.balance.toNumber();
    }
    if(obj.amount) {
        serialized.amount = obj.amount.toNumber();
    }
    return serialized
}

export async function createAccount(data) {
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

        // now we need 4 things from our user(name, type, balance, isDefault)
        // we have already created data model for the accounts of user. 

        // convert balance to float
        const balanceToFloat = parseFloat(data.balance)
        if(isNaN(balanceToFloat)) {
            throw new Error("Invalid Balance Amount")
        }

        // check if this is the users first account or not. 
        const existingAccount = await db.account.findMany({
            where: {
                userId: user.id
            },
        })

        // if its a default account or not
        const shouldBeDefault = existingAccount.length === 0 ? true: data.isDefault;

        if(shouldBeDefault) {
            await db.account.updateMany({
                where: {
                    userId: user.id,
                    isDefault: true
                },
                data: {
                    isDefault: false
                },
            })
        }

        const account = await db.account.create({
            data: {
                ...data,
                balance: balanceToFloat,
                userId: user.id,
                isDefault: shouldBeDefault
            }
        })

        //next js does not support decimal values. so we need to convert the balance to numbers
        // so wee to serialize it. 

        const serializedAccount = serializeTransaction(account);
        revalidatePath("/dashboard");
        return {success: true, data: serializedAccount}

    } catch(e) {
        console.log(e)
    }
}

export async function getUserAccounts(data) {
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

    const accounts = await db.account.findMany({
        where: {
            userId: user.id
        },
        orderBy: {
            createdAt: "desc"
        },
        include:{
            _count: {
                select: {
                    transactions: true
                }
            }
        }
    })
    const serializedAccount = accounts.map(serializeTransaction);
    return serializedAccount
}

export async function getDashboardData() {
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

    //get all user transactions 
    const transactions = await db.transaction.findMany({
        where: {
            userId: user.id
        },
        orderBy: {
            date: "desc"
        }
    })
    return transactions.map(serializeTransaction)
}   