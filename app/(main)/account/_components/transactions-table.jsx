"use client"

import { bulkDeleteTransactions } from '@/actions/accountsServerActions'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { categoryColors } from '@/data/categories'
import useFetch from '@/hooks/use-fetch'
import { compareAsc, format } from 'date-fns'
import { ChevronDown, ChevronUp, Clock, MoreHorizontal, RefreshCw, Search, Trash2, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { useRouter } from 'next/navigation'
import React, { useEffect, useMemo, useState } from 'react'
import { BarLoader } from 'react-spinners'
import { toast } from 'sonner'

const RECURRING_INTERVALS = {
    DAILY: "Daily",
    WEEKLY: "Weekly",
    MONTHLY: "Monthly",
    YEARLY: "Yearly"
}

const PAGE_SIZE = 10

const TransactionsTable = ({transactions}) => {

    //for the edit and delete button
    const router = useRouter()

    //this is for selecting and sorting the transactions
    const [selectedIds, setSelectedIds] = useState([])
    const [sortConfig, setSortCOnfig] = useState({
        field: "date",
        order: "desc"
    })

    const [currentPage, setCurrentPage] = useState(1)

    const [searchTerm, setSearchTerm] = useState("")
    const [typeFilter, setTypeFilter] = useState("")
    const [recurringFilter, setRecurringFilter] = useState("")

    const filteredAndSortedTransactions = useMemo(()=>{

        let result = [...transactions]

        if(searchTerm) {
            const searchLower = searchTerm.toLowerCase()
            result = result.filter((transaction)=>
                transaction.description?.toLowerCase().includes(searchLower)
            )
        }

        if(recurringFilter) {
            result = result.filter((transaction)=> {
                if(recurringFilter === "recurring") return transaction.isRecurring
                return !transaction.isRecurring
            })
        }

        if(typeFilter) {
            result = result.filter((transaction)=> 
                transaction.type === typeFilter
            )
        }

        result.sort((a,b)=>{
            let comparision = 0 
            switch(sortConfig.field) {
                case "date":
                    comparision = new Date(a.date) - new Date(b.date)
                    break
                case "amount":
                    comparision = a.amount - b.amount
                    break
                case "category":
                    comparision = a.category.localeCompare(b.category)
                    break    

                default: 
                    comparision = 0 
            }
            return sortConfig.order === "asc" ? comparision : -comparision;
        })

        return result

    },[transactions, searchTerm, typeFilter, recurringFilter, sortConfig])

    const totalPages = Math.max(1, Math.ceil(filteredAndSortedTransactions.length / PAGE_SIZE))
    const clampedPage = Math.min(currentPage, totalPages)
    const startIdx = (clampedPage - 1) * PAGE_SIZE
    const endIdx = startIdx + PAGE_SIZE
    const paginated = useMemo(
    () => filteredAndSortedTransactions.slice(startIdx, endIdx),
    [filteredAndSortedTransactions, startIdx, endIdx]
    )

    // Keep page in range if filters shrink results
    useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages)
    }, [totalPages, currentPage])

    const handleSort = (field) => {
        setSortCOnfig((current)=>({
            field,
            order: 
                current.field == field && current.order === "asc" ? "desc" : "asc"
        }))
        setCurrentPage(1)
    }

    const handleSelect = (id) => {
        setSelectedIds((current)=>current.includes(id)?current.filter(item=>item!=id):[...current,id])
    }

    // const handleSelectAll = () => {
    //     setSelectedIds((current)=>current.length === filteredAndSortedTransactions.length
    //     ?[]
    //     :filteredAndSortedTransactions.map(t=>t.id))
    // }

    const handleSelectAll = () => {
        const pageIds = paginated.map(t => t.id)
        setSelectedIds((current) => {
        const allSelected = pageIds.every(id => current.includes(id))
        if (allSelected) return current.filter(id => !pageIds.includes(id))
        const set = new Set(current)
        pageIds.forEach(id => set.add(id))
        return Array.from(set)
        })
    }

    const handleClearFilters = () => {
        setSearchTerm("")
        setTypeFilter("")
        setRecurringFilter("")
        setSelectedIds([])
        setCurrentPage(1)
    }

    const {loading: deleteLoading, fn: deleteFn, data:deleted} = useFetch(bulkDeleteTransactions)

    const handleBulkDelete = async () => {
        if (!selectedIds.length) return;
      
        const ok = window.confirm(
          `Are you sure you want to delete ${selectedIds.length} transaction${selectedIds.length > 1 ? "s" : ""}?`
        );
        if (!ok) return;
      
        deleteFn(selectedIds); // runs server action
      };

    useEffect(()=>{
        if(deleted && !deleteLoading) {
            toast.success("Transactions deleted successfully")
            setSelectedIds([])
            router.refresh?.(); 
        }
    },[deleted, deleteLoading])

    useEffect(() => {
        const onKey = (e) => {
          const tag = (e.target && e.target.tagName) || ''
          const typing = ['INPUT','TEXTAREA','SELECT'].includes(tag) || e.target?.isContentEditable
          if (typing) return
          if (e.key === 'ArrowRight') setCurrentPage(p => Math.min(totalPages, p + 1))
          if (e.key === 'ArrowLeft')  setCurrentPage(p => Math.max(1, p - 1))
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [totalPages])

  return (
    <div className='space-y-4'>
    {deleteLoading && (<BarLoader className='mt-4' width={"100%"} color='#049689'/>)}
    
        {/* filters */}
        <div className='flex flex-col sm:flex-row gap-4'>
            <div className='relative flex-1'>
                <Search className='absolute left-2 top-2.5 h-4 w-4 text-muted-foreground' />
                <Input 
                placeholder={"Search Transactions...."}
                value={searchTerm}
                onChange={(e)=>{ setSearchTerm(e.target.value); setCurrentPage(1) }}
                className={"pl-8"}
                />
            </div>
            
            <div className='flex gap-2'>
                <Select value={typeFilter} onValueChange={(v)=>{ setTypeFilter(v); setCurrentPage(1) }}>
                    <SelectTrigger>
                        <SelectValue placeholder="All Types" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="INCOME">INCOME</SelectItem>
                        <SelectItem value="EXPENSE">EXPENSE</SelectItem>
                    </SelectContent>
                </Select>

                <Select value={recurringFilter} onValueChange={(value)=>{ setRecurringFilter(value); setCurrentPage(1) }}>
                    <SelectTrigger className={"w-[140px]"}>
                        <SelectValue placeholder="All Transactions" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="recurring">Recurring Only</SelectItem>
                        <SelectItem value="non-recurring">Non-Recurring Only</SelectItem>
                    </SelectContent>
                </Select>

                {selectedIds.length > 0 &&
                    <div>
                        <Button variant={"destructive"} size={"sm"} onClick={handleBulkDelete}>
                            <Trash2 className='h-4 w-4 mr-1'/>
                            Delete Transaction ({selectedIds.length})
                        </Button>
                    </div>
                }
            {/* 
                {selectedIds.length > 0 && (
                    <div className='flex items-center gap-2'>
                    {selectedIds.length === filteredAndSortedTransactions.length ? (
                        <Button variant={"destructive"} size={"sm"} onClick={handleBulkDelete}>
                            <Trash2 className='h-4 w-4 mr-1'/>
                            Delete All ({selectedIds.length})
                        </Button>
                    ) : (
                        <Button variant={"destructive"} size={"sm"} onClick={handleBulkDelete}>
                            <Trash2 className='h-4 w-4 mr-1'/>
                            Delete Transaction ({selectedIds.length})
                        </Button>
                    )}
                    </div>
                )} */}

                {(searchTerm || typeFilter || recurringFilter) && (
                    <Button variant={"outline"} size={"icon"} onClick={handleClearFilters} title={"Clear Filters"}>
                        <X className='h-4 w-5'/>
                    </Button>
                )}

            </div>
        </div>
        {/* transactions */}
        <div className='rounded-md border'>
            <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead className="w-[50px]">
                        <Checkbox onCheckedChange={handleSelectAll} 
                        checked={paginated.length > 0 && paginated.every(t => selectedIds.includes(t.id))}
                        />
                    </TableHead>
                    <TableHead className="cursor-pointer" onClick={()=> handleSort("date")}>
                        <div className='flex items-center'>
                            Date {sortConfig.field === "date" && (sortConfig.order==="asc"
                            ? (
                            <ChevronUp className='ml-1 h-4 w-4'/>
                            ) : (
                            <ChevronDown className='ml-1 h-4 w-4'/>
                        ))}
                        </div>
                    </TableHead>
                    <TableHead>
                        Description
                    </TableHead>
                    <TableHead className="cursor-pointer" onClick={()=> handleSort("category")}>
                        <div className='flex items-center'>
                            Category {sortConfig.field === "category" && (sortConfig.order==="asc"
                            ? (
                            <ChevronUp className='ml-1 h-4 w-4'/>
                            ) : (
                            <ChevronDown className='ml-1 h-4 w-4'/>
                        ))}
                        </div>                    
                    </TableHead>
                    <TableHead className="cursor-pointer" onClick={()=> handleSort("amount")}>
                        <div className='flex items-center'>
                            Amount {sortConfig.field === "amount" && (sortConfig.order==="asc"
                            ? (
                            <ChevronUp className='ml-1 h-4 w-4'/>
                            ) : (
                            <ChevronDown className='ml-1 h-4 w-4'/>
                        ))}
                        </div>                    
                    </TableHead>
                    <TableHead>
                        Recurring
                    </TableHead>
                    <TableHead className="w-[50px]">
                        
                    </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {paginated.length === 0?(
                        <TableRow>
                            <TableCell colSpan={7} className={"text-center text-muted-foreground"}>
                                No Transaction Found
                            </TableCell>
                        </TableRow>
                    ):(
                        paginated.map((transaction)=> (
                            <TableRow key={transaction.id}>
                                <TableCell className="font-medium">
                                    <Checkbox onCheckedChange={()=> handleSelect(transaction.id)}
                                        checked={selectedIds.includes(transaction.id)}
                                    />
                                </TableCell>
                                <TableCell>{format(new Date(transaction.date), "PP")}</TableCell>
                                <TableCell>{transaction.description}</TableCell>
                                <TableCell className={"capitalize"}>
                                    <span style={{background: categoryColors[transaction.category]}} className='px-2 py-1 rounded text-white text-sm'>
                                        {transaction.category}
                                    </span>
                                    </TableCell>
                                <TableCell className={"text-right font-medium"} style={{color: transaction.type === "EXPENSE" ? "red" : "green"}}>
                                    {transaction.type === "EXPENSE" ? "-" : "+"}$
                                    {transaction.amount.toFixed(2)}
                                </TableCell>
                                <TableCell>
                                    {transaction.isRecurring ? (
                                        <Tooltip>
                                            <TooltipTrigger>
                                                <Badge variant={"outline"} className={"gap-1 cursor-pointer bg-purple-100 text-purple-700 hover:bg-purple-200"}>
                                                    <RefreshCw className='h-3 w-3' />
                                                    {RECURRING_INTERVALS[transaction.recurringInterval]}
                                                </Badge>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <div className='text-sm'>
                                                    <div className='font-medium'>Next Date:</div>
                                                    <div>{format(new Date(transaction.nextRecurringDate), "PP")}</div>
                                                </div>
                                            </TooltipContent>
                                        </Tooltip>
                                    ): (
                                        <Badge variant={"outline"} className={"gap-1"}>
                                            <Clock className='h-3 w-3' />
                                            One-time
                                        </Badge>
                                    )}
                                </TableCell>
                                <TableCell>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button className={"h-8 w-8 p-0"} variant={"ghost"}>
                                            <MoreHorizontal className='h-4 w-4'/>
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent>
                                        <DropdownMenuItem 
                                        onClick={()=>
                                            router.push(`/transaction/create?edit=${transaction.id}`
                                            )
                                        }>
                                            Edit
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem className={"text-destructive"} 
                                        onClick={()=>deleteFn([transaction.id])}
                                        >
                                            Delete
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))

                    )}
                </TableBody>
            </Table>
            <div className="flex items-center justify-between p-3">
                <div className="text-sm text-muted-foreground">
                    Showing {paginated.length ? startIdx + 1 : 0}-{Math.min(endIdx, filteredAndSortedTransactions.length)} of {filteredAndSortedTransactions.length}
                </div>
                <div className="flex items-center gap-2">
                    <Button
                    variant="outline"
                    size="icon"
                    onClick={() => { setCurrentPage(p => Math.max(1, p - 1)); setSelectedIds([]) }}
                    disabled={clampedPage === 1}
                    aria-label="Previous page"
                    >
                    <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="text-sm tabular-nums">
                    Page {clampedPage} / {totalPages}
                    </span>
                    <Button
                    variant="outline"
                    size="icon"
                    onClick={() => { setCurrentPage(p => Math.min(totalPages, p + 1)); setSelectedIds([]) }}
                    disabled={clampedPage === totalPages}
                    aria-label="Next page"
                    >
                    <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        </div>
    </div>
  )
}

export default TransactionsTable