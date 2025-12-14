const token = localStorage.getItem("token");

// ===================== AUTH CHECK =====================
if(window.location.pathname.includes("home.html") && !token){
  window.location.href="/index.html";
}

// ===================== LOAD FEED =====================
async function loadFeed() {
  if (!token) return;

  try {
    const res = await fetch("/api/posts/feed", {
      headers: { "x-auth-token": token }
    });
    const posts = await res.json();

    const feed = document.getElementById("feed");
    feed.innerHTML = "";

    posts.reverse().forEach(post => {
      const div = document.createElement("div");
      div.className = "post";

      div.innerHTML = `
        <h4>${post.user.username}</h4>
        <img src="${post.image}" class="post-image" onerror="this.src='https://via.placeholder.com/400x400?text=No+Image';">
        <p>${post.caption}</p>
        <div class="actions">
          <button class="like-btn" onclick="likePost('${post._id}')">❤️ ${post.likes.length}</button>
          <button class="unlike-btn" onclick="unlikePost('${post._id}')">💔</button>
        </div>
        <div class="comments">
          <input id="comment-${post._id}" placeholder="Add comment">
          <button onclick="addComment('${post._id}')">💬 Comment</button>
          <div id="comments-${post._id}">
            ${post.comments.map(c => `<p><b>${c.user.username}:</b> ${c.text}</p>`).join('')}
          </div>
        </div>
      `;
      feed.appendChild(div);
    });
  } catch (err) {
    console.error(err);
  }
}

// ===================== CREATE POST =====================
async function createPost() {
  const image = document.getElementById("image").value;
  const caption = document.getElementById("caption").value;

  if (!image || !caption) { alert("Image & caption required"); return; }

  await fetch("/api/posts", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-auth-token": token },
    body: JSON.stringify({ image, caption })
  });

  document.getElementById("image").value = "";
  document.getElementById("caption").value = "";
  loadFeed();
}

// ===================== LIKE / UNLIKE =====================
async function likePost(id) {
  await fetch(`/api/posts/like/${id}`, { method: "POST", headers: { "x-auth-token": token } });
  loadFeed();
}

async function unlikePost(id) {
  await fetch(`/api/posts/unlike/${id}`, { method: "POST", headers: { "x-auth-token": token } });
  loadFeed();
}

// ===================== COMMENTS =====================
async function addComment(id) {
  const text = document.getElementById(`comment-${id}`).value;
  if (!text) return;

  await fetch(`/api/posts/comment/${id}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-auth-token": token },
    body: JSON.stringify({ text })
  });
  loadFeed();
}

// ===================== LOAD USERS (FOLLOW/UNFOLLOW) =====================
async function loadUsers() {
  const res = await fetch("/api/users", { headers: { "x-auth-token": token } });
  const users = await res.json();
  const list = document.getElementById("usersList");
  list.innerHTML = "";

  users.forEach(u => {
    if(u._id === currentUserId) return; // skip self
    const div = document.createElement("div");
    div.innerHTML = `
      <span>${u.username}</span>
      <button onclick="toggleFollow('${u._id}')">
        ${u.isFollowing ? "Unfollow" : "Follow"}
      </button>
    `;
    list.appendChild(div);
  });
}

async function toggleFollow(userId) {
  await fetch(`/api/users/follow/${userId}`, { method: "POST", headers: { "x-auth-token": token } });
  loadUsers();
}

// ===================== LOGOUT =====================
function logout() {
  localStorage.removeItem("token");
  window.location.href="/index.html";
}

// ===================== INITIALIZE =====================
document.addEventListener("DOMContentLoaded", () => {
  loadFeed();
  loadUsers();
});
