import { getUserAccounts } from '@/actions/dashboardServerActions'
import { defaultCategories } from '@/data/categories'
import React from 'react'
import AddTransactionForm from '../_components/transaction-form'
import { getTransaction } from '@/actions/transactionServerActions'

const AddTransactionPage = async ({ searchParams }) => {

    const params = await searchParams;     
    const editId = params?.edit ?? null;   
  
    let initialData = null 
    if(editId) {
        const transaction = await getTransaction(editId)
        initialData = transaction
    }

    const accounts = await getUserAccounts()

  return (
    <div className='max-w-3xl mx-auto px-5'>
        <h1 className='text-5xl gradient gradient-title mb-8'>{editId ? "Edit" : "Add"} Transaction</h1>
        <AddTransactionForm accounts={accounts} categories={defaultCategories} editMode={!!editId} initialData={initialData}/>
    </div>
  )
}

export default AddTransactionPage