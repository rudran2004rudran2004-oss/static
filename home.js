document.addEventListener("DOMContentLoaded", function () {          
            // ===================================================
            //  DATA FLOW ANIMATION
            // ===================================================
    document.getElementById("runSimulation").addEventListener("click", () => {
        const nodes = ["inputNode","connection1","aiNode","connection2","quantumNode","connection3","outputNode"];
        let i = 0;
        const interval = setInterval(() => {
            nodes.forEach(id => document.getElementById(id).classList.remove("active"));
            document.getElementById(nodes[i]).classList.add("active");
            i++;
            if (i >= nodes.length) clearInterval(interval);
        }, 500);
        document.getElementById("processingSpeed").innerText = Math.floor(Math.random()*200) + " ms";
        document.getElementById("securityScore").innerText = "100%";
    });
});
      
document.getElementById("exportPDF").addEventListener("click", function () {
    window.location.href = "/generate-pdf";
});

document.getElementById("uploadForm").addEventListener("submit", function (e) {
    e.preventDefault(); // ✅ Prevent page reload

    const fileInput = document.getElementById("fileInput");
    const file = fileInput.files[0];
    const formData = new FormData();
    formData.append("file", file);

    fetch("/upload", {
        method: "POST",
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        alert(data.message); // ✅ Show popup
        document.getElementById("filePreview").innerHTML = `<p>${data.message}</p>`;
    })
    .catch(error => {
        console.error("Upload failed:", error);
        alert("❌ Upload failed.");
        document.getElementById("filePreview").innerHTML = "<p>Error uploading file.</p>";
    });
});
// session timeout

function checkSessionPeriodically() {
    setInterval(async () => {
        try {
            const response = await fetch("/check_session");
            const result = await response.json();

            if (!result.signed_in) {
                alert("Session expired. Reloading");
                // If still signed in, reload the home page
                window.location.href = "/";  // replace with your home route
            }
        } catch (error) {
            console.error("Error checking session:", error);
        }
    }, 60000); // check every 60 seconds
}

document.addEventListener("DOMContentLoaded", checkSessionPeriodically);
// script to  Post-Quantum Cryptography
document.addEventListener("DOMContentLoaded", function() {

document.getElementById("encryptPQC").addEventListener("click", async () => {
    const message = document.getElementById("pqcMessage").value;

    const response = await fetch("/encrypt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message })
    });

    const result = await response.json();

    document.getElementById("pqcEncrypted").innerText = result.enc;
    document.getElementById("pqcDecrypted").innerText = result.dec;
});
})

// quantum signature
// sign in button for quantum signature
document.addEventListener("DOMContentLoaded", function() {
    const actionBtn = document.getElementById("actionBtn");

    // Step 1: Handle Sign in button click
    actionBtn.addEventListener("click", async function() {
        try {
            // Fetch the sign-in page
            const response = await fetch("/security_sign", { method: "GET" });
            const html = await response.text();

            // Replace page content with sign-in page
            document.body.innerHTML = html;

            // Step 2: Attach login form handler
            const loginForm = document.getElementById("loginForm");
            if (loginForm) {
                loginForm.addEventListener("submit", async function(event) {
                    event.preventDefault();

                    const username = document.getElementById("username").value;
                    const password = document.getElementById("password").value;

                    try {
                        const loginResponse = await fetch("/login", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ username, password })
                        });

                        const result = await loginResponse.json();

                        if (result.status === "success") {
                            // Redirect to home page
                            window.location.href = result.redirect;

                            // After redirect, update button text
                            // (This assumes the button exists on home page too)
                            actionBtn.textContent = "Signed in";
                        } else {
                            alert("Login failed. Please try again.");
                        }
                    } catch (error) {
                        console.error("Error during login:", error);
                        alert("An error occurred. Please try again.");
                    }
                });
            }
        } catch (error) {
            console.error("Error loading sign-in page:", error);
        }
    });
});

// sign document

document.addEventListener("DOMContentLoaded", function() {

        //qkd  trigger button
    document.getElementById("generateQKD").addEventListener("click", function() {
        // Redirect the browser to the Flask route
        window.location.href = "/qkd";
    });

    const signBtn = document.getElementById("sign_document");
    const fileInput = document.getElementById("fileInput");

    // When button is clicked, check session first
    signBtn.addEventListener("click", async () => {
        try {
            const sessionResponse = await fetch("/check_session");
            const sessionResult = await sessionResponse.json();

            if (!sessionResult.signed_in) {
                alert("You must sign in first!");
                window.location.href = "/security_sign";  // redirect to sign-in page
                return;
            }

            // If signed in, trigger hidden file input
            fileInput.click();
        } catch (error) {
            console.error("Error checking session:", error);
            alert("Could not verify session.");
        }
    });

    // When user selects a file
    // When user selects a file
fileInput.addEventListener("change", async () => {
    const file = fileInput.files[0];
    if (!file) {
        alert("No file selected.");
        return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
        const response = await fetch("/upload_from_web", {
            method: "POST",
            body: formData
        });

        const result = await response.json();

        // ✅ UPDATE: show public key in verificationStatus instead of alert
        const status = document.getElementById("digitalSignature");
        status.innerHTML = `
            <span class="status-icon">✅</span>
            <div style="flex:1;">
                <div style="font-weight:600; margin-bottom:8px;">${result.message}</div>
                <div style="font-size:12px; color:#6c757d; margin-bottom:4px;">Public Key</div>
                <textarea readonly rows="5"
                    style="width:100%; font-family:monospace; font-size:11px;
                           background:#f8f9fa; border:1px solid #dee2e6;
                           border-radius:6px; padding:8px; resize:vertical;"
                >${result.public_key}</textarea>
            </div>
        `;

    } catch (error) {
        console.error("Error uploading file:", error);
        document.getElementById("verificationStatus").innerHTML =
            `<span class="status-icon">❌</span><span>An error occurred while uploading the file.</span>`;
    }
});
    // verify document
    // redirect
    document.getElementById("verify_document").addEventListener("click", () => {
        window.location.href = "/verify_file";
    });

//get files for verification
document.getElementById("verifyBtn").addEventListener("click", async () => {
    const signatureFile = document.getElementById("signatureInput").files[0];
    const publicKeyFile = document.getElementById("publicKeyInput").files[0];
    const documentFile = document.getElementById("documentInput").files[0];

    if (!signatureFile || !publicKeyFile || !documentFile) {
        alert("Please upload all three files before verifying.");
        return;
    }

    const formData = new FormData();
    formData.append("signature", signatureFile);
    formData.append("public_key", publicKeyFile);
    formData.append("document", documentFile);

    try {
        const response = await fetch("/verify_file", {
            method: "POST",
            body: formData
        });

        const result = await response.json();
        alert(result.message); // Flask decides what message to send back
    } catch (error) {
        console.error("Error sending files:", error);
        alert("Verification request failed.");
    }
});


});

