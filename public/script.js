const token = localStorage.getItem("token");

// ===================== LOGIN =====================
async function login() {
  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;

  if (!email || !password) {
    alert("Enter email & password");
    return;
  }

  try {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();
    if (res.ok) {
      localStorage.setItem("token", data.token);
      window.location.href = "/home.html";
    } else {
      alert(data.message || "Login failed");
    }
  } catch (err) {
    alert("Server error");
    console.error(err);
  }
}

// ===================== SIGNUP =====================
async function signup() {
  const username = document.getElementById("signupUsername").value;
  const email = document.getElementById("signupEmail").value;
  const password = document.getElementById("signupPassword").value;

  if (!username || !email || !password) {
    alert("Fill all fields");
    return;
  }

  try {
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password })
    });

    const data = await res.json();
    if (res.ok) {
      alert("Signup successful. Please login.");
      backToLogin();
    } else {
      alert(data.message || "Signup failed");
    }
  } catch (err) {
    alert("Server error");
    console.error(err);
  }
}

// ===================== LOGOUT =====================
function logout() {
  localStorage.removeItem("token");
  window.location.href = "/index.html";
}

// ===================== CREATE POST =====================
async function createPost() {
  const image = document.getElementById("image").value;
  const caption = document.getElementById("caption").value;

  if (!image || !caption) {
    alert("Image & caption required");
    return;
  }

  try {
    await fetch("/api/posts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-auth-token": token
      },
      body: JSON.stringify({ image, caption })
    });

    // Clear inputs
    document.getElementById("image").value = "";
    document.getElementById("caption").value = "";

    loadFeed();
  } catch (err) {
    alert("Failed to create post");
    console.error(err);
  }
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
        <img src="${post.image}" class="post-image">
        <p>${post.caption}</p>
        <div style="display:flex; gap:10px; margin:5px 0;">
          <button class="like-btn" onclick="likePost('${post._id}')">Like (${post.likes.length})</button>
          <button class="unlike-btn" onclick="unlikePost('${post._id}')">Unlike</button>
        </div>
        <div class="comments">
          <h5>Comments</h5>
          <div id="comments-${post._id}">
            ${post.comments.map(c => `<p><b>${c.user.username}:</b> ${c.text}</p>`).join('')}
          </div>
          <input id="comment-${post._id}" placeholder="Add comment">
          <button onclick="addComment('${post._id}')">Comment</button>
        </div>
      `;

      feed.appendChild(div);
    });
  } catch (err) {
    console.error(err);
  }
}

// ===================== LIKE / UNLIKE =====================
async function likePost(id) {
  try {
    await fetch(`/api/posts/like/${id}`, {
      method: "POST",
      headers: { "x-auth-token": token }
    });
    loadFeed();
  } catch (err) {
    console.error(err);
  }
}

async function unlikePost(id) {
  try {
    await fetch(`/api/posts/unlike/${id}`, {
      method: "POST",
      headers: { "x-auth-token": token }
    });
    loadFeed();
  } catch (err) {
    console.error(err);
  }
}

// ===================== ADD COMMENT =====================
async function addComment(id) {
  const text = document.getElementById(`comment-${id}`).value;
  if (!text) return;

  try {
    await fetch(`/api/posts/comment/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-auth-token": token },
      body: JSON.stringify({ text })
    });
    loadFeed();
  } catch (err) {
    console.error(err);
  }
}

// ===================== AUTH CHECK =====================
if (window.location.pathname.includes("home.html") && !token) {
  window.location.href = "/index.html";
}

// ===================== UI TABS (LOGIN PAGE) =====================
function openSignUp() {
  document.getElementById("loginBox").style.display = "none";
  document.getElementById("signupBox").style.display = "block";
  document.getElementById("forgotBox").style.display = "none";
}

function openForgot() {
  document.getElementById("loginBox").style.display = "none";
  document.getElementById("signupBox").style.display = "none";
  document.getElementById("forgotBox").style.display = "block";
}

function backToLogin() {
  document.getElementById("loginBox").style.display = "block";
  document.getElementById("signupBox").style.display = "none";
  document.getElementById("forgotBox").style.display = "none";
}

function forgotPassword() {
  alert("Forgot password is demo only");
}
