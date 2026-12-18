const GITHUB_USERNAME = "syozer123";

async function loadGithubProfile(){
  const profileBox = document.querySelector("#github-profile");
  const repoBox = document.querySelector("#github-repos");
  if(!profileBox || !repoBox) return;
  profileBox.textContent = "Loading public GitHub information...";
  repoBox.innerHTML = "";
  try{
    const userResponse = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}`);
    if(!userResponse.ok) throw new Error(userResponse.status === 404 ? "GitHub did not return a public profile for this username." : "GitHub could not be reached right now. Please try again later.");
    const user = await userResponse.json();
    profileBox.innerHTML = `<p><strong>${escapeHTML(user.name || user.login)}</strong> · <a href="${user.html_url}" target="_blank" rel="noopener">View GitHub profile</a></p>
      <p>${escapeHTML(user.bio || "No public bio is listed on this GitHub profile.")}</p>
      <p class="muted">${user.public_repos} public repositories · ${user.followers} followers</p>`;
    const reposResponse = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=6`);
    if(!reposResponse.ok) throw new Error("The profile loaded, but the public repositories could not be loaded.");
    const repos = await reposResponse.json();
    if(!repos.length){repoBox.textContent = "There are no public repositories to display yet.";return;}
    repoBox.innerHTML = repos.map(repo => `<article class="repo">
      <h3><a href="${repo.html_url}" target="_blank" rel="noopener">${escapeHTML(repo.name)}</a></h3>
      <p>${escapeHTML(repo.description || "No description has been added yet.")}</p>
      <small>${escapeHTML(repo.language || "Language not specified")} · ★ ${repo.stargazers_count} · Updated ${new Date(repo.updated_at).toLocaleDateString()}</small>
    </article>`).join("");
  }catch(error){
    profileBox.textContent = error.message;
    repoBox.textContent = "You can still visit the GitHub profile using the link below.";
  }
}
function escapeHTML(value){
  return String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
document.addEventListener("DOMContentLoaded",()=>{
  loadGithubProfile();
  const form = document.querySelector("#contact-form");
  if(form){
    form.addEventListener("submit",event=>{
      event.preventDefault();
      const status = document.querySelector("#form-status");
      if(!form.checkValidity()){
        form.reportValidity();
        status.textContent = "Please complete all required fields and enter a valid email address.";
        return;
      }
      const name = document.querySelector("#name").value.trim();
      const email = document.querySelector("#email").value.trim();
      const message = document.querySelector("#message").value.trim();
      const subject = encodeURIComponent(`Portfolio contact from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
      status.textContent = "Your email application will open with your message. Please send it from there.";
      window.location.href = `mailto:s.yusufozer@gmail.com?subject=${subject}&body=${body}`;
    });
  }
});