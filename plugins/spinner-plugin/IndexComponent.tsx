import React from "react"
import {Rocket, Shield, Zap} from "lucide-react"

export default function Component() {
    return (
        <div style={{
            padding: "20px",
            borderRadius: "8px",
            border: "1px solid #eaeaea",
            display: "flex",
            flexDirection: "column",
            gap: "10px"
        }}>
            <h3 style={{display: "flex", alignItems: "center", gap: "8px"}}>
                <Zap color="#eab308" fill="#eab308"/> SSR Plugin Active
            </h3>
            <p>This component was rendered on the server.</p>
            <div style={{display: "flex", gap: "15px"}}>
                <Shield color="#3b82f6"/>
                <Rocket color="#ef4444"/>
            </div>
        </div>
    )
}