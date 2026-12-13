const API_URL = import.meta.env.VITE_API_URL;

export async function getRides(filters = {}) {
    const query = new URLSearchParams(filters);
    const res = await fetch(`${API_URL}/rides?${query}`);

    if (!res.ok) throw new Error("Failed to fetch rides");

    return res.json();
}

export async function createRide(ride) {
    const res = await fetch(`${API_URL}/rides`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(ride)
    });

    if (!res.ok) throw new Error("Failed to create ride");

    return res.json();
}
const rides = await getRides({
    pickup: "KIIT Campus",
    destination: "Bhubaneswar Airport",
    departureTime: "2026-12-20T10:00:00+05:30"
});

console.log(rides);

await createRide({
    pickup: "KIIT Campus",
    destination: "Bhubaneswar Airport",
    departureTime: "2026-12-20T10:00:00+05:30",
    availableSeats: 3,
    estimatedFare: 600
});