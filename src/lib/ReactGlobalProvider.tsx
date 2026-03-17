"use client"

import * as React from "react"
import {useEffect} from "react"

export default function ReactGlobalProvider({children}: { children: React.ReactNode }) {
    useEffect(() => {
        (window as any).React = React
    }, [])

    return <>{children}</>
}