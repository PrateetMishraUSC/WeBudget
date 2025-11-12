import { getDashboardData, getUserAccounts } from '@/actions/dashboardServerActions';
import { Card, CardContent } from '@/components/ui/card';
import CreateAccountDrawer from '@/components/ui/create-account-drawer';
import { Plus } from 'lucide-react';
import React, { Suspense } from 'react'
import AccountCard from './_components/account-card';
import { getCurrentBudget } from '@/actions/budgetServerActions';
import BudgetProgress from './_components/budget-progess';
import DashboardOverview from './_components/transaction-overview';

async function DashboardPage () {

    // this is our server action we wont be needing our hooks as they work on client side. 
    const accounts = await getUserAccounts()

    const transactions = await getDashboardData()

    const defaultAccount = accounts?.find((account)=> account.isDefault)

    let budgetData = null 
    if(defaultAccount) {
        budgetData = await getCurrentBudget(defaultAccount.id)
    }

  return (
    <div className='mt-5'>
        {/* Budget Progress */}
        {defaultAccount && 
            <BudgetProgress initialBudget={budgetData?.budget} currentExpenses={budgetData?.currentExpenses || 0} />
        }
        {/* Overview */}
        <Suspense fallback={"Loading Overview..."}>
            <DashboardOverview accounts={accounts} transactions={transactions || []}/>
        </Suspense>

        {/* Account Grid */}
        <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-3'>
            <CreateAccountDrawer>
                <Card className={"hover:shadow-md transition-shadow cursor-pointer"}>
                    <CardContent className={"flex flex-col items-center justify-center text-muted-foreground h-24 pt-5"}>
                        <Plus className='h-10 w-10 mb-2' />
                        <p className='text-sm font-medium'>Add New Account</p>
                    </CardContent>
                </Card>
            </CreateAccountDrawer>

            {accounts.length >0 && accounts?.map((account) => {
                return <AccountCard key={account.id} account={account} />
            })}
        </div>
    </div>
    
  );
}

export default DashboardPage