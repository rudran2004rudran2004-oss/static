document.addEventListener("DOMContentLoaded", () => {
    const signatureInput = document.getElementById("signatureInput");
    const publicKeyInput = document.getElementById("publicKeyInput");
    const documentInput = document.getElementById("documentInput");
    const verifyBtn = document.getElementById("verifyBtn");

    // Enable/disable the verify button depending on file selection
    function checkFiles() {
        if (signatureInput.files.length && publicKeyInput.files.length && documentInput.files.length) {
            verifyBtn.disabled = false;
        } else {
            verifyBtn.disabled = true;
        }
    }

    signatureInput.addEventListener("change", checkFiles);
    publicKeyInput.addEventListener("change", checkFiles);
    documentInput.addEventListener("change", checkFiles);

    // Send files to Flask backend when button is clicked
    verifyBtn.addEventListener("click", async () => {
        const formData = new FormData();
        formData.append("signature", signatureInput.files[0]);
        formData.append("public_key", publicKeyInput.files[0]);
        formData.append("document", documentInput.files[0]);
        formData.append("algorithm", "Dilithium2"); // optional extra field

        try {
            const response = await fetch("/verify_file", {
                method: "POST",
                body: formData
            });

            const result = await response.json();
            // Show backend response (you can replace alert with updating your result section)
            alert(result.message);
        } catch (error) {
            console.error("Error sending files:", error);
            alert("Verification request failed.");
        }
    });
});