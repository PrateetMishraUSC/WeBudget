"use client"

import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { categoryColors } from '@/data/categories'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import React, { useState } from 'react'
import { Cell, Legend, Pie, PieChart, ResponsiveContainer } from 'recharts'

const COLORS = [
    "#FF6384", // pink/red
    "#36A2EB", // blue
    "#FFCE56", // yellow
    "#4BC0C0", // teal
    "#9966FF", // purple
    "#FF9F40", // orange
    "#C9CBCF", // gray
    "#8DD17E", // green
    "#E77FBF", // magenta
    "#5C6BC0"  // indigo
]

const DashboardOverview = ({accounts, transactions}) => {

    const initialId = accounts.find(a => a.isDefault)?.id || accounts[0]?.id || "";
  
    const [selectedAccountId, setSelectedAccountId] = useState(initialId);

    const accountTransactions = transactions.filter((t)=> t.accountId === selectedAccountId)

    const recentTransactions = accountTransactions.sort((a,b)=> new Date(b.date) - new Date(a.date)).slice(0, 5)

    const currentDate = new Date()
    const currentMonthExpenses = accountTransactions.filter((t)=> {
        const transactionDate = new Date(t.date)
        return (
            t.type === "EXPENSE" &&
            transactionDate.getMonth() === currentDate.getMonth() &&
            transactionDate.getFullYear() === currentDate.getFullYear()
        )
    })

    const expensesByCategory = currentMonthExpenses.reduce((acc, transaction)=> {
        const category = transaction.category
        if(!acc[category]) {
            acc[category] = 0
        }
        acc[category] += transaction.amount
        return acc
    },{})

    const pieChartData = Object.entries(expensesByCategory).map(([category, amount])=>({
            name: category, 
            value: amount
        }))

  return (
    <div className='grid gap-4 md:grid-cols-2 mb-5'>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle className="text-base font-normal">Recent Transaction</CardTitle>
                <Select value={selectedAccountId} onValueChange={setSelectedAccountId}>
                    <SelectTrigger className="w-[150px]">
                        <SelectValue placeholder="Select Account" />
                    </SelectTrigger>
                    <SelectContent>
                        {accounts.map((account) => (
                            <SelectItem key={account.id} value={account.id}>
                                {account.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </CardHeader>

            <CardContent>
                <div className='space-y-4'>
                    {recentTransactions.length === 0 ? (
                        <p className='text-center text-muted-foreground py-4'>No recent transactions</p>
                    ) : (
                        recentTransactions.map((transaction) => {
                            return (
                                <div className='flex items-center justify-between' key={transaction.id}>
                                    <div className='space-y-1'>
                                        <p className='text-sm font-medium leading-none'>
                                            {transaction.description || "Untitled Description"}
                                        </p>
                                        <p className='text-sm text-muted-foreground'>
                                            {format(new Date(transaction.date), "PP")}
                                        </p>
                                    </div>
                                    <div className='flex items-center gap-2'>
                                        <div className={cn("flex items-center", transaction.type === "EXPENSE" ? "text-red-500" : "text-green-500")}>
                                            {transaction.type === "EXPENSE" ? (
                                                <ArrowDownRight className='mr-1 h-4 w-4'/>
                                            ) : (
                                                <ArrowUpRight className='mr-1 h-4 w-4'/>
                                            )}
                                            ${transaction.amount.toFixed(2)}
                                        </div>
                                    </div>
                                </div>
                            )
                        })
                    )}
                </div>
            </CardContent> 
        </Card>

        <Card>
            <CardHeader>
                <CardTitle className="text-base font-normal">Monthly Expense Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="p-0 py-4">
                    {pieChartData.length === 0 ? (
                        <p className='text-center text-muted-foreground'>No expense this month</p>
                    ) : (
                        <div className='h-68'>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={pieChartData} cx="50%" cy="50%" outerRadius={110} fill='#8884d8' dataKey="value" label={({value})=>`$${value.toFixed(2)}`}>
                                        {
                                        pieChartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={categoryColors[entry.name]}/>
                                        ))
                                        }
                                    </Pie>
                                    <Legend
                                    layout="vertical"
                                    verticalAlign="middle"
                                    align="right"
                                    wrapperStyle={{ right: 60 }}   // pushes legend outside so chart has more space
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    )}
            </CardContent>
        </Card>
    </div>
  )
}

export default DashboardOverview