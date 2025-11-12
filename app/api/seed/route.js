import { seedTransactions } from "@/actions/seedTransactions";

export async function GET(){
    const result = await seedTransactions()
    return Response.json(result)
}