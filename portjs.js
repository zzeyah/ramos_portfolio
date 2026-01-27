 let currentAttachments = [];
    let posts = [];

    window.onload = function() {
        const saved = localStorage.getItem("posts");
        if (saved) {
            posts = JSON.parse(saved);
            posts.forEach(post => renderPost(post));
        }
    };

    const fileInput = document.getElementById("fileInput");
    const attachments = document.getElementById("attachments");

    fileInput.addEventListener("change", () => {
        attachments.innerHTML = "";
        currentAttachments = [];

    [...fileInput.files].forEach(file => {
        const reader = new FileReader();
        const div = document.createElement("div");
        div.className = "attachment";

        if (file.type.startsWith("image/")) {
            reader.onload = () => {
                div.innerHTML = `
                    <div class="file-preview">
                        <a href="${reader.result}" target="_blank">
                            <img src="${reader.result}">
                            </a>
                            <span>${file.name}</span>
                        </div>
                    `;
                    attachments.appendChild(div);

                    currentAttachments.push({
                        type: "image",
                        name: file.name,
                        url: reader.result
                    });
                };
                reader.readAsDataURL(file);

        } else {
            const url = URL.createObjectURL(file);
                div.innerHTML = `
                    <div class="file-preview">
                        <span>${file.name}</span>
                        <a href="${url}" target="_blank">View File</a>
                    </div>
                `;
                attachments.appendChild(div);

                currentAttachments.push({
                    type: "file",
                    name: file.name,
                    url: url
                });
            }
        });
    });

    function addLink() {
        const url = prompt("Paste your link:");
        if (!url) return;

        const div = document.createElement("div");
        div.className = "attachment";

        div.innerHTML = `
            <div class="file-preview">
                <a href="${url}" target="_blank">${url}</a>
            </div>
        `;
        attachments.appendChild(div);

        currentAttachments.push({
            type: "link",
            url: url
        });
    }

    function submitPost() {
        const text = document.getElementById("postText").value.trim();
        const type = document.getElementById("postType").value;

        if (text === "" && currentAttachments.length === 0) {
            alert("Input some File!");
            return;
        }

        const postData = {
            type: type,
            text: text,
            attachments: currentAttachments
        };

        posts.unshift(postData); 
        localStorage.setItem("posts", JSON.stringify(posts)); 

        renderPost(postData);

        document.getElementById("postText").value = "";
        attachments.innerHTML = "";
        fileInput.value = "";
        currentAttachments = [];
    }

function renderPost(postData) {
    const postFeed = document.getElementById("postFeed");

    const post = document.createElement("div");
    post.className = "post-card";
    post.style.marginTop = "20px";
    post.style.position = "relative";

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "delete-btn";
    deleteBtn.addEventListener("click", () => {
        post.remove();
        posts = posts.filter(p => p !== postData);
        localStorage.setItem("posts", JSON.stringify(posts));
    });
    post.appendChild(deleteBtn);

    const typeLabel = document.createElement("h4");
    typeLabel.textContent = postData.type.toUpperCase();
    post.appendChild(typeLabel);

    if (postData.text !== "") {
        const p = document.createElement("p");
        p.textContent = postData.text;
        post.appendChild(p);
    }

    const newAttachments = document.createElement("div");
    newAttachments.className = "attachments";

    postData.attachments.forEach(item => {
        const div = document.createElement("div");
        div.className = "attachment";

        if (item.type === "image") {
            div.innerHTML = `
                <div class="file-preview">
                    <a href="${item.url}" target="_blank">
                        <img src="${item.url}">
                    </a>
                    <span>${item.name}</span>
                </div>
            `;
        } else if (item.type === "file") {
            div.innerHTML = `
                <div class="file-preview">
                    <span>${item.name}</span>
                    <a href="${item.url}" target="_blank">View File</a>
                </div>
            `;
        } else if (item.type === "link") {
            div.innerHTML = `
                <div class="file-preview">
                    <a href="${item.url}" target="_blank">${item.url}</a>
                </div>
            `;
        }

        newAttachments.appendChild(div);
    });

    post.appendChild(newAttachments);
    postFeed.prepend(post);

    applyFilter();
    }

    function applyFilter() {
        const filterType = document.getElementById("filterType").value;
        const postCards = document.querySelectorAll("#postFeed .post-card");

        postCards.forEach(card => {
            const typeLabel = card.querySelector("h4").textContent.toLowerCase();
            if (filterType === "all" || typeLabel === filterType) {
                card.style.display = "block";
            } else {
                card.style.display = "none";
            }
        });
    }