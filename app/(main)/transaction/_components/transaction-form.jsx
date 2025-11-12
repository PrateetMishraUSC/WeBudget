"use client"

import { createTransaction, updateTransaction } from '@/actions/transactionServerActions'
import { transactionSchema } from '@/app/lib/schema'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import CreateAccountDrawer from '@/components/ui/create-account-drawer'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import useFetch from '@/hooks/use-fetch'
import { zodResolver } from '@hookform/resolvers/zod'
import { format, set } from 'date-fns'
import { Calendar1Icon, Loader2 } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import ReceiptScanner from './receipt-scanner'

const AddTransactionForm = ({accounts,categories, editMode=false, initialData=null}) => {

    const {register, setValue, handleSubmit, formState:{errors}, watch, getValues, reset} = useForm({
        resolver: zodResolver(transactionSchema),
        defaultValues: 
            editMode && initialData?{
                type: initialData.type,
                amount: initialData.amount.toString(),
                description: initialData.description,
                accountId: initialData.accountId,
                category: initialData.actegory,
                date: new Date(initialData.date),
                isRecurring: initialData.isRecurring,
                ...(initialData.recurringInterval && {
                    recurringInterval: initialData.recurringInterval
                })
            } : 
                {
                    type: "EXPENSE",
                    amount: "",
                    description: "",
                    accountId: accounts.find((acc) => acc.isDefault)?.id,
                    date: new Date(),
                    isRecurring: false
                }
    })

    const {loading: transactionLoading, data: transactionData, fn: transactionFn} = useFetch(editMode? updateTransaction : createTransaction)

    const type = watch("type")
    const isRecurring = watch("isRecurring")
    const date = watch("date")
    const category = watch("category");

    const filteredCategories = categories.filter((category)=> category.type === type)

    const router = useRouter()
    const searchParams = useSearchParams()
    const editId = searchParams.get("edit")

    const onSubmit = async (data) => {
        const formData = {
            ...data,
            amount: parseFloat(data.amount)
        }

        if(editId) {
            transactionFn(editId, formData)
        } else {
            transactionFn(formData)
        }

    }

    useEffect(()=>{
        if(transactionData?.success && !transactionLoading) {
            toast.success(editMode?"Transaction updated successfully":"Transaction created successfully")
            reset()
            router.push(`/account/${transactionData.data.accountId}`)
        }

    },[transactionLoading, transactionData, editMode])

    const handleScanComplete = (scannedData) => {
        console.log(scannedData)
        if(scannedData) {
            setValue("amount", scannedData.amount.toString())
            setValue("date", scannedData.date)
            if(scannedData.description) {
                setValue("description", scannedData.description)
            }
            if(scannedData.category) {
                setValue("category", scannedData.category)
            }
        }
    }

  return (
    <form className='space-y-6' onSubmit={handleSubmit(onSubmit)}>
        {/* AI Reciept Scanner */}
        {!editMode && <ReceiptScanner onScanComplete={handleScanComplete}/>
}
        <div className='space-y-2'>
            <label className='text-sm font-medium'>Type</label>
            <Select onValueChange={(value)=> setValue("type", value)} defaultValue={type}>
                <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select Type" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="EXPENSE">Expense</SelectItem>
                    <SelectItem value="INCOME">Income</SelectItem>
                </SelectContent>
            </Select>

            {errors.type && (
                <p className='text-red-500 text-sm'>{errors.type.message}</p>
            )}
        </div>

        <div className='grid gap-6 md:grid-cols-2'>
            <div className='space-y-2'>
                <label className='text-sm font-medium'>Amount</label>
                <Input type={"number"} step="0.01" placeholder="0.00" {...register("amount")}/>

                {errors.amount && (
                    <p className='text-red-500 text-sm'>{errors.amount.message}</p>
                )}
            </div>

            <div className='space-y-2'>
            <label className='text-sm font-medium'>Account</label>
            <Select onValueChange={(value)=> setValue("accountId", value)} defaultValue={getValues("accountId")}>
                <SelectTrigger className={"w-full"}>
                    <SelectValue placeholder="Select Account" />
                </SelectTrigger>
                <SelectContent>
                    {accounts.map((account)=>(
                        <SelectItem key={account.id} value={account.id}>
                            {account.name} (${parseFloat(account.balance).toFixed(2)})
                        </SelectItem>
                    ))}
                    <CreateAccountDrawer>
                        <Button variant="ghost" className={"w-full gradient gradient-title"}>Create new account for your transactions</Button>
                    </CreateAccountDrawer>
                </SelectContent>
            </Select>

            {errors.accountId && (
                <p className='text-red-500 text-sm'>{errors.accountId.message}</p>
            )}
            </div>
        </div>

        <div className='space-y-2'>
            <label className='text-sm font-medium'>Category</label>
            <Select onValueChange={(value)=> setValue("category", value)} value={category}>
                <SelectTrigger className={"w-full"}>
                    <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                    {filteredCategories.map((category)=>(
                        <SelectItem key={category.id} value={category.id}>
                            {category.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            {errors.category && (
                <p className='text-red-500 text-sm'>{errors.category.message}</p>
            )}
        </div>

        <div className='space-y-2'>
            <label className='text-sm font-medium'>Date</label>
            <Popover>
                <PopoverTrigger asChild>
                    <Button variant={"outline"} className={"w-full pl-3 text-left font-normal"}>
                        {date ? format(date, "PPP") : <span>Pick a date</span>}
                        <Calendar1Icon className='ml-auto h-4 w-4 opacity-50'/>
                    </Button>
                </PopoverTrigger>
                <PopoverContent className={"w-auto p-0"} align='start'>
                    <Calendar mode="single" selected={date} onSelect={(date)=> setValue("date", date)} disabled={(date) => date > new Date() || date < new Date("1900-01-01")} initialFocus/>
                </PopoverContent>
            </Popover>
            {errors.date && (
                <p className='text-red-500 text-sm'>{errors.date.message}</p>
            )}
        </div>

        <div className='space-y-2'>
            <label className='text-sm font-medium'>Description</label>
            <Input placeholder="Enter Description" {...register("description")}/>
            {errors.description && (
                <p className='text-sm text-red-500'>{errors.description.message}</p>
            )}
        </div>

        <div className='flex items-center justify-between rounded-lg border p-3'>
            <div className='space-y-0.5'>
                <label htmlFor='balance' className='text-sm font-medium cursor-pointer'>Recurring Transaction</label>
                <p className='text-sm text-muted-foreground'>Set up a recurring schedule for this transaction</p>
            </div>
                <Switch 
                    onCheckedChange={(checked) => setValue("isRecurring", checked)}
                    checked={isRecurring}
                />
        </div>

        {isRecurring && 
            <div className='space-y-2'>
                <label className='text-sm font-medium'>Recurring Interval</label>
                <Select onValueChange={(value)=> setValue("recurringInterval", value)} defaultValue={getValues("recurringInterval")}>
                    <SelectTrigger className={"w-full"}>
                        <SelectValue placeholder="Select Interval" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="DAILY">DAILY</SelectItem>
                        <SelectItem value="WEEKLY">WEEKLY</SelectItem>
                        <SelectItem value="MONTHLY">MONTHLY</SelectItem>
                        <SelectItem value="YEARLY">YEARLY</SelectItem>
                    </SelectContent>
                </Select>

                {errors.recurringInterval && (
                    <p className='text-red-500 text-sm'>{errors.recurringInterval.message}</p>
                )}
            </div>
        }

        <div className='grid gap-2 md:grid-cols-2'>
            <Button  type='button' className="cursor-pointer w-full" variant={"outline"} onClick={() => router.back()}>
                Cancel
            </Button>
            <Button className="cursor-pointer w-full bg-gradient-to-br from-cyan-500 via-green-500 to-emerald-500 animate-gradient 
            hover:opacity-90 transition-opacity text-white hover:text-white cursor-pointer" variant="outline" type="submit" disabled={transactionLoading}>
                {transactionLoading ? (
                    <>
                        <Loader2 className='mr-2 animate-spin'/>
                        {editMode ? <span>Updating Transaction...</span> : <span>Creating Transaction...</span>}    
                    </>
                ) : editMode ?(
                    <span>Update Transaction</span>
                ) : (
                    <span>Create Transaction</span>
                )}
            </Button>
        </div>

    </form>
  )
}

export default AddTransactionForm