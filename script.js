const foodList = document.getElementById("foodList");
const searchBox = document.getElementById("searchBox");
const toggleThemeBtn = document.getElementById("toggleTheme");
const summary = document.getElementById("summary");

let allPosts = [];

async function fetchFood() {
  try {
    const res = await fetch("http://localhost:3000/foodPosts");
    allPosts = await res.json();

    allPosts = allPosts.map(post => ({
      ...post,
      availableUntil: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    }));

    displayPosts(allPosts);
    updateSummary(allPosts);
  } catch (err) {
    console.error("Error fetching food posts:", err);
  }
}

function displayPosts(posts) {
  foodList.innerHTML = "";

  posts.forEach(post => {
    const li = document.createElement("li");
    li.innerHTML = `
      <img src="${post.image || './images/no-image.jpg'}" 
           alt="${post.title}" 
           class="food-img"
           onerror="this.onerror=null;this.src='./images/no-image.jpg';">
      <h3>${post.title}</h3>
      <p>${post.description}</p>
      <p><strong>Location:</strong> ${post.location}</p>
      <p><strong>Available until:</strong> ${new Date(post.availableUntil).toLocaleString()}</p>
      <button class="claim-btn" ${post.claimed ? "disabled" : ""}>
        ${post.claimed ? "Already Claimed" : "Claim"}
      </button>
    `;

    const claimBtn = li.querySelector(".claim-btn");
    claimBtn.addEventListener("click", async () => {
      await claimFood(post.id);
    });

    foodList.appendChild(li);
  });
}

async function claimFood(id) {
  try {
    const post = allPosts.find(p => p.id === id);
    if (post && !post.claimed) {
      await fetch(`http://localhost:3000/foodPosts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ claimed: true })
      });
      fetchFood();
    }
  } catch (err) {
    console.error("Error claiming food:", err);
  }
}

searchBox.addEventListener("input", () => {
  const query = searchBox.value.toLowerCase();
  const filtered = allPosts.filter(
    post =>
      post.title.toLowerCase().includes(query) ||
      post.location.toLowerCase().includes(query)
  );
  displayPosts(filtered);
  updateSummary(filtered);
});

toggleThemeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

function updateSummary(posts) {
  const availableCount = posts.filter(p => !p.claimed).length;
  summary.textContent = `Showing ${posts.length} items. ${availableCount} available for claiming.`;
}

fetchFood();
