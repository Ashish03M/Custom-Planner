import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { captureLead } from "@/lib/leads/sheets";

const leadSchema = z.object({
    fullName: z.string().min(2, "Name is required"),
    email: z.string().email("Invalid email address"),
    targetRoleLabel: z.string(),
    weeklyHours: z.string(),
    timelineLabel: z.string(),
    learnerType: z.string().optional(),
    selectedSkips: z.array(z.string()).optional(),
    appVersion: z.string().optional(),
    honeypot: z.string().optional(), // Hidden field for bot protection
});

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const validation = leadSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { error: "Invalid data", details: validation.error.format() },
                { status: 400 }
            );
        }

        const data = validation.data;

        // Simple honeypot check
        if (data.honeypot && data.honeypot.trim() !== "") {
            // Silently reject bots (return success to confuse them)
            return NextResponse.json({ success: true });
        }

        // Send to Google Sheets (fire and forget? No, user wants to wait?)
        // User said: "When user clicks... 1) Save lead data... 2) Then generate PDF"
        // So we should await it.

        const success = await captureLead({
            fullName: data.fullName,
            email: data.email,
            targetRoleLabel: data.targetRoleLabel,
            weeklyHours: data.weeklyHours,
            timelineLabel: data.timelineLabel,
            learnerType: data.learnerType,
        });

        if (!success) {
            // Log error but return success to frontend so PDF still downloads?
            // "If api fails, log error but allow PDF download" -> Implementation Plan
            console.error("Lead capture failed, but proceeding with workflow.");
        }

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error("API Error processing lead:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}
