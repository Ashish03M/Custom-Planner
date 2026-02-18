import { SavedProfile, PlanInput } from "./types";

const STORAGE_KEY = "roadmap_profile_v1";

export function saveProfile(profile: SavedProfile): void {
    if (typeof window === "undefined") return;
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch (e) {
        console.error("Failed to save profile", e);
    }
}

export function loadProfile(): SavedProfile | null {
    if (typeof window === "undefined") return null;
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) return null;
        const profile = JSON.parse(stored);
        // Basic schema check
        if (!profile.version || !profile.userInfo || !profile.planInput) {
            return null;
        }
        return profile as SavedProfile;
    } catch {
        return null;
    }
}

export function clearProfile(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem(STORAGE_KEY);
}

export function exportProfile(profile: SavedProfile): void {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(profile, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `roadmap_${profile.userInfo.name.replace(/\s+/g, '_')}_${profile.timestamp}.json`);
    document.body.appendChild(downloadAnchorNode); // required for firefox
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
}

export function validateProfile(data: any): SavedProfile | null {
    if (!data || typeof data !== 'object') return null;
    if (!data.version || !data.userInfo || !data.planInput) return null;
    // We could add deeper validation here if needed
    return data as SavedProfile;
}
