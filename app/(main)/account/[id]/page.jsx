import { getAccountsWithTransactions } from '@/actions/accountsServerActions'
import { notFound } from 'next/navigation'
import React, { Suspense } from 'react'
import TransactionsTable from '../_components/transactions-table'
import { BarLoader } from 'react-spinners'
import AccountsChart from '../_components/account-chart'

const AccountsPage = async ({params}) => {

    const { id } = await params

    const accountData = await getAccountsWithTransactions(id)

    if(!accountData) {
        notFound()
    }

    const {transactions, ...account} = accountData

    return (
        <div className='space-y-8 px-5'>
            <div className='flex gap-4 items-end justify-between'>
                <div>
                    <h1 className='text-5xl sm:text-6xl font-bold gradient gradient-title capitalize'>{account.name}</h1>
                    <p className='text-muted-foreground'>{account.type.charAt(0) + account.type.slice(1).toLowerCase()} Account</p>
                </div>
                <div className='text-right pb-2'>
                    <div className='text- xl sm:text-2xl font-bold'>${parseFloat(account.balance).toFixed(2)}</div>
                    <p className='text-muted-foreground text-sm'>{account._count.transactions} Transactions</p>
                </div>
            </div>

            {/* chart section */}
            <Suspense fallback={<BarLoader className='mt-4' width={"100%"} color='#049689'/>}>
                <AccountsChart transactions={transactions} />

            </Suspense>

            {/* Transactions table */}
            <Suspense fallback={<BarLoader className='mt-4' width={"100%"} color='#049689'/>}>
                <TransactionsTable transactions={transactions} />

            </Suspense>
        </div>
    )
}

export default AccountsPage