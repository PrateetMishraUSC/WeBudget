import React, { Suspense } from 'react'
import DashboardPage from './page'
import {BarLoader} from 'react-spinners'

const DashboardLayout = () => {
  return (
    <div>
        <h1 className='text-6xl font-bold gradient gradient-title mb-5'>
            DashBoard
        </h1>
        <Suspense fallback={<BarLoader className='mt-4' width={"100%"} color='#049689'/>}>
            <DashboardPage />
        </Suspense>
    </div>
  )
}

export default DashboardLayout