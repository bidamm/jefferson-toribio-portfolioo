/* ========================================
1. INITIALIZE THE MAP
======================================== */

const map = L.map("mymap");

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);


/* ========================================
2. PINNED LOCATIONS
======================================== */

const locations = [
    {
        id: "1",
        name: "Camp Phillips Central Elementary School",
        description: "A public elementary school in the Camp Phillips area of Agusan Canyon.",
        lat: 8.330112,
        lng: 124.813914,
        zoom: 18,
        type: "school"
    },
    {
        id: "2",
        name: "Camp Phillips Food Hub",
        description: "A local dining spot near the commercial area in Barangay Agusan Canyon.",
        lat: 8.329425,
        lng: 124.812681,
        zoom: 18,
        type: "food"
    },
    {
        id: "3",
        name: "San Isidro Labrador Chapel",
        description: "A neighborhood chapel serving residents around Plantation Central.",
        lat: 8.332604,
        lng: 124.815226,
        zoom: 18,
        type: "church"
    },
    {
        id: "4",
        name: "My Home - Plantation Central",
        description: "Jefferson E. Toribio's home in the Plantation Central area of Camp Phillips.",
        lat: 8.327864,
        lng: 124.818103,
        zoom: 17,
        type: "home"
    },
    {
        id: "5",
        name: "Agusan Canyon Covered Court",
        description: "A community sports venue near the barangay center.",
        lat: 8.323918,
        lng: 124.809742,
        zoom: 16,
        type: "venue"
    },
    {
        id: "6",
        name: "Plantation Corner Store",
        description: "A neighborhood convenience store serving Plantation Central residents.",
        lat: 8.328732,
        lng: 124.817296,
        zoom: 16,
        type: "store"
    },
    {
        id: "7",
        name: "Camp Phillips Mini Mart",
        description: "A small grocery and convenience store around Camp Phillips.",
        lat: 8.331506,
        lng: 124.811742,
        zoom: 16,
        type: "store"
    },
    {
        id: "8",
        name: "Plantation Community Arena",
        description: "A local venue for barangay events and community activities.",
        lat: 8.326215,
        lng: 124.820008,
        zoom: 16,
        type: "venue"
    },
    {
        id: "9",
        name: "Canyon Sweets and Coffee",
        description: "A casual cafe near the Agusan Canyon community area.",
        lat: 8.332218,
        lng: 124.808926,
        zoom: 16,
        type: "food"
    },
    {
        id: "10",
        name: "Plantation Eatery",
        description: "A neighborhood eatery around Camp Phillips.",
        lat: 8.329987,
        lng: 124.819174,
        zoom: 16,
        type: "food"
    },
    {
        id: "11",
        name: "Agusan Canyon Police Outpost",
        description: "A barangay-area police outpost in Agusan Canyon.",
        lat: 8.324867,
        lng: 124.811285,
        zoom: 18,
        type: "police"
    },
    {
        id: "12",
        name: "Camp Phillips Volunteer Fire Point",
        description: "A community fire-response point serving Plantation Central and nearby streets.",
        lat: 8.327142,
        lng: 124.814182,
        zoom: 18,
        type: "fire"
    }
];


/* ========================================
3. CUSTOM MARKER ICONS
======================================== */

function createMarkerIcon(className, size = 24) {
    const half = size / 2;
    return L.divIcon({
        className: "",
        html: `<div class="${className}"></div>`,
        iconSize: [size, size],
        iconAnchor: [half, half],
        popupAnchor: [0, -half]
    });
}

const markerIcons = {
    home: createMarkerIcon("home-marker", 30),
    school: createMarkerIcon("school-marker"),
    food: createMarkerIcon("food-marker"),
    church: createMarkerIcon("church-marker"),
    store: createMarkerIcon("store-marker"),
    venue: createMarkerIcon("venue-marker"),
    police: createMarkerIcon("police-marker"),
    fire: createMarkerIcon("fire-marker")
};


/* ========================================
4. CREATE MAP MARKERS
======================================== */

const markers = [];
const locationDropdown = document.getElementById("locationDropdown");

locations.forEach(function (location) {
    const selectedIcon = markerIcons[location.type] || markerIcons.venue;
    const isHome = location.type === "home";

    const marker = L.marker([location.lat, location.lng], {
        icon: selectedIcon,
        zIndexOffset: isHome ? 1000 : 0
    }).addTo(map);

    const popupContent = `
        <div>
            <div class="popup-title">
                ${location.name}
            </div>
            <p>${location.description}</p>
            <small>
                Latitude: ${location.lat}<br>
                Longitude: ${location.lng}
            </small>
        </div>
    `;

    marker.bindPopup(popupContent);

    markers.push({
        marker: marker,
        location: location
    });

    const option = document.createElement("option");
    option.value = location.id;
    option.textContent = isHome ? `${location.name} (Home)` : location.name;
    locationDropdown.appendChild(option);
});


/* ========================================
5. DISPLAY ALL LOCATIONS
======================================== */

const locationBounds = L.latLngBounds(
    locations.map(function (location) {
        return [location.lat, location.lng];
    })
);

map.fitBounds(locationBounds, {
    padding: [60, 60],
    maxZoom: 15
});


/* ========================================
6. FUNCTION TO FIND A LOCATION
======================================== */

function findLocation(locationId) {
    const selected = markers.find(function (item) {
        return item.location.id === locationId;
    });

    if (!selected) {
        return;
    }

    map.flyTo(
        [selected.location.lat, selected.location.lng],
        selected.location.zoom,
        {
            animate: true,
            duration: 1.5
        }
    );

    selected.marker.openPopup();
}


/* ========================================
7. LOCATION DROPDOWN
======================================== */

locationDropdown.addEventListener("change", function () {
    const locationId = this.value;
    if (locationId !== "") {
        findLocation(locationId);
    }
});


/* ========================================
8. SEARCH PINNED LOCATIONS
======================================== */

const searchInput = document.getElementById("locationSearch");
const searchResults = document.getElementById("searchResults");
const clearSearch = document.getElementById("clearSearch");

searchInput.addEventListener("input", function () {
    const searchText = this.value.toLowerCase().trim();
    searchResults.innerHTML = "";

    if (searchText === "") {
        searchResults.style.display = "none";
        return;
    }

    const filteredLocations = markers.filter(function (item) {
        const name = item.location.name.toLowerCase();
        const description = item.location.description.toLowerCase();
        return name.includes(searchText) || description.includes(searchText);
    });

    if (filteredLocations.length === 0) {
        const noResult = document.createElement("div");
        noResult.className = "no-results";
        noResult.textContent = "No pinned location found.";
        searchResults.appendChild(noResult);
        searchResults.style.display = "block";
        return;
    }

    filteredLocations.forEach(function (item) {
        const result = document.createElement("div");
        result.className = "search-result-item";
        result.textContent = item.location.name;

        result.addEventListener("click", function () {
            findLocation(item.location.id);
            locationDropdown.value = item.location.id;
            searchInput.value = item.location.name;
            searchResults.style.display = "none";
        });

        searchResults.appendChild(result);
    });

    searchResults.style.display = "block";
});


/* ========================================
9. CLEAR SEARCH
======================================== */

clearSearch.addEventListener("click", function () {
    searchInput.value = "";
    searchResults.style.display = "none";
    searchResults.innerHTML = "";
    searchInput.focus();
});


/* ========================================
10. HIDE SEARCH RESULTS
======================================== */

document.addEventListener("click", function (event) {
    if (!event.target.closest(".search-container")) {
        searchResults.style.display = "none";
    }
});


/* ========================================
11. ZOOM OUT BUTTON
======================================== */

const zoomOutBtn = document.getElementById("zoomOutBtn");

zoomOutBtn.addEventListener("click", function () {
    map.zoomOut();
});


/* ========================================
12. SHOW ALL LOCATIONS BUTTON
======================================== */

const showAllBtn = document.getElementById("showAllBtn");

showAllBtn.addEventListener("click", function () {
    map.fitBounds(locationBounds, {
        padding: [60, 60],
        maxZoom: 15
    });

    locationDropdown.value = "";
    searchInput.value = "";
    searchResults.innerHTML = "";
    searchResults.style.display = "none";

    document.querySelectorAll(".project-card[data-location-id]").forEach(function (card) {
        card.classList.remove("active-card");
    });
});


/* ========================================
13. RESPONSIVE MAP
======================================== */

window.addEventListener("load", function () {
    map.invalidateSize();
});

window.addEventListener("resize", function () {
    map.invalidateSize();
});


/* ========================================
14. PROJECT CARD TO MAP PIN SYNC
======================================== */

const projectCards = document.querySelectorAll(".project-card[data-location-id]");
const mapElement = document.getElementById("mymap");

projectCards.forEach(function (card) {
    card.addEventListener("click", function (event) {
        if (event.target.closest("a, button")) {
            return;
        }

        const locationId = card.dataset.locationId;
        const matchedItem = markers.find(function (item) {
            return item.location.id === locationId;
        });

        if (!matchedItem) {
            return;
        }

        locationDropdown.value = locationId;

        if (mapElement) {
            mapElement.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }

        map.invalidateSize();
        findLocation(locationId);
    });
});