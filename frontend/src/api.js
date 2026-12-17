//allow to change backend URL when deployed to AWS
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"

export async function getSolves() {
    const response = await fetch(`${API_URL}/solves`)

    if (!response.ok) {
        throw new Error("Failed to retrieve solves")
    }

    return response.json()
}

export async function getStats() {
    const response = await fetch(`${API_URL}/stats`)

    if (!response.ok) {
        throw new Error("Failed to retrieve statistics")
    }

    return response.json()
}

//can be used for manual solve entry
export async function createSolve(solve) {
    const response = await fetch(`${API_URL}/solves`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(solve)
    })

    if (!response.ok) {
        throw new Error("Failed to save solve")
    }

    return response.json()
}

//update
export async function updateSolve(id, solve) {
    const response = await fetch(`${API_URL}/solves/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(solve)
    })

    if (!response.ok) {
        throw new Error("Failed to update solve")
    }

    return response.json()
}

//delete
export async function deleteSolve(id) {
    const response = await fetch(`${API_URL}/solves/${id}`, {
        method: "DELETE"
    })

    if (!response.ok) {
        throw new Error("Failed to delete solve")
    }
}