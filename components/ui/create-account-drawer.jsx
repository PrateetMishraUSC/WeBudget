"use client";

import React, { useEffect, useState } from 'react'
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger } from './drawer';
import { Form, useForm } from 'react-hook-form';
import { zodResolver } from "@hookform/resolvers/zod"
import { accountSchema } from '@/app/lib/schema';
import { Input } from './input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select';
import { Switch } from './switch';
import { Button } from './button';
import useFetch from '@/hooks/use-fetch';
import { createAccount } from '@/actions/dashboardServerActions';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const CreateAccountDrawer = ({children}) => {

    const [open, setOpen] = useState(false);

    const {register, handleSubmit, formState:{errors}, setValue, watch, reset} = useForm({
        resolver: zodResolver(accountSchema),
        defaultValues: {
            name: "",
            type: "CURRENT",
            balance: "",
            isDefault: false,
        }
    })

    const {data: newAccount, error, fn: createAccountFn,loading: createAccountLoading } = useFetch(createAccount)

    useEffect(()=>{
        if(newAccount && !createAccountLoading) {
            toast.success("Account Created Successfully")
            reset()
            setOpen(false)
        }
    }, [createAccountLoading, newAccount])

    useEffect(()=>{
        if (error) {
            toast.error(error.message || "Failed to Create Account")
        }
    }, [error])

    const onSubmit = async(data)=> {
        await createAccountFn(data)
    }



    return (
    <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>{children}</DrawerTrigger>
            <DrawerContent>
                <DrawerHeader>
                <DrawerTitle className={"flex items-left"}>Create New Account</DrawerTitle>
                </DrawerHeader>
                <div className='px-4 pb-4'>
                    <form className='space-y-4' onSubmit={handleSubmit(onSubmit)}>
                        <div className='space-y-2'>
                            <label htmlFor='name' className='text-sm font-medium'>Account Name</label>
                            <Input 
                                id="name"
                                placeholder="e.g., Main Checking"
                                {...register("name")}
                            />
                            {errors.name && (
                                <p className='text-sm text-red-500'>{errors.name.message}</p>
                            )}
                        </div>

                        <div className='space-y-2'>
                            <label htmlFor='name' className='text-sm font-medium'>Account Type</label>
                            <Select 
                                onValueChange={(value) => setValue("type", value)}
                                defaultValue={watch("type")}
                            >
                                <SelectTrigger id="type" className="w-[100%]">
                                    <SelectValue placeholder="Select Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="CURRENT">CURRENT</SelectItem>
                                    <SelectItem value="SAVINGS">SAVINGS</SelectItem>
                                </SelectContent>
                            </Select>
                            {errors.type && (
                                <p className='text-sm text-red-500'>{errors.type.message}</p>
                            )}
                        </div>

                        <div className='space-y-2'>
                            <label htmlFor='balance' className='text-sm font-medium'>Initial Balance</label>
                            <Input 
                                id="balance"
                                type="number"
                                step="0.01"
                                placeholder="0.00"
                                {...register("balance")}
                            />
                            {errors.balance && (
                                <p className='text-sm text-red-500'>{errors.balance.message}</p>
                            )}
                        </div>

                        <div className='flex items-center justify-between rounded-lg border p-3'>
                            <div className='space-y-0.5'>
                                <label htmlFor='balance' className='text-sm font-medium cursor-pointer'>Set As Default</label>
                                <p className='text-sm text-muted-foreground'>This account will be selected by default for transactions</p>
                            </div>
                                <Switch 
                                    id="isDefault"
                                    onCheckedChange={(checked) => setValue("isDefault", checked)}
                                    checked={watch("isDefault")}
                                />
                        </div>

                        <div className='flex gap-4 pt-4'>
                            <DrawerClose asChild>
                                <Button className={"flex-1"} variant={"outline"} type="button">
                                    Cancel
                                </Button>
                            </DrawerClose>

                            <Button className={"flex-1"} type="submit" disabled = {createAccountLoading}>
                                {
                                    createAccountLoading 
                                    ? (
                                    <><Loader2 className='mr-2 h-4 2-4 animate-spin'/>Creating....</>) 
                                    : (
                                        "Create Account"
                                    )
                                }
                            </Button>
                        </div>
                    </form>
                </div>
        </DrawerContent>
    </Drawer>
  ) 
}

export default CreateAccountDrawer