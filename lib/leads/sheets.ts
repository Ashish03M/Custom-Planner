export type LeadData = {
    fullName: string;
    email: string;
    targetRoleLabel: string;
    weeklyHours: string;
    timelineLabel: string;
    learnerType?: string;
};

/** Format current time in IST (Asia/Kolkata) */
function getISTTimestamp(): string {
    return new Date().toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
    });
}

export async function captureLead(data: LeadData): Promise<boolean> {
    const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;

    if (!webhookUrl) {
        console.warn("GOOGLE_SHEETS_WEBHOOK_URL is not defined. Skipping lead capture.");
        return false;
    }

    try {
        const payload = {
            timestamp: getISTTimestamp(),
            ...data,
        };

        const response = await fetch(webhookUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            console.error(`Failed to capture lead: ${response.status} ${response.statusText}`);
            return false;
        }

        return true;
    } catch (error) {
        console.error("Error capturing lead to Google Sheets:", error);
        return false;
    }
}
