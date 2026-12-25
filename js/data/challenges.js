/* ==========================================================
   CYBER SAFETY QUEST — Interactive Threat Arena Challenges
   Phishing pop-ups, Fake Login URLs, Downloads, Prizes, Password Lab
   ========================================================== */

export const THREAT_CHALLENGES = Object.freeze([
  // --- PHISHING POP-UPS ---
  {
    id: "tc-phish-1",
    type: "PHISHING POP-UP",
    mode: "alert",
    title: "Urgent Bank Suspension Alert",
    artifact: "FROM: security@bank-alert-99.info\nSUBJ: Account LOCKED in 10 mins! Click http://verify-now.cc",
    prompt: "How do you respond to this urgent alert?",
    timeLimit: 12,
    choices: [
      { label: "Click the link and re-enter my password", correct: false },
      { label: "Delete & report phishing; check official bank app", correct: true },
      { label: "Reply with my account number and OTP", correct: false },
    ],
    tip: "Urgency + weird domain = textbook phishing. Always verify via the official app!",
  },
  {
    id: "tc-phish-2",
    type: "PHISHING POP-UP",
    mode: "alert",
    title: "Fake Virus Warning Banner",
    artifact: "🚨 CRITICAL: 19 VIRUSES FOUND! Call +1-800-FAKE-FIX immediately or lose all files!",
    prompt: "This flashing banner just popped up in your browser. Best move?",
    timeLimit: 11,
    choices: [
      { label: "Call the toll-free number for remote support", correct: false },
      { label: "Download the 'FreeCleaner.exe' button shown", correct: false },
      { label: "Close the tab/browser without clicking inside the ad", correct: true },
    ],
    tip: "Websites cannot scan your hard drive for viruses. That is scareware!",
  },
  {
    id: "tc-phish-3",
    type: "PHISHING POP-UP",
    mode: "alert",
    title: "Delivery Fee SMS Trap",
    artifact: "SMS: Parcel held at depot! Pay ₹29 redelivery fee at: https://in-p0st-pay.xyz",
    prompt: "You don't remember ordering anything. What should you do?",
    timeLimit: 11,
    choices: [
      { label: "Pay ₹29 quickly so the parcel returns", correct: false },
      { label: "Ignore, block sender, and report as SMS scam", correct: true },
      { label: "Forward the link to friends to check", correct: false },
    ],
    tip: "Tiny-fee parcel scams steal full card details and OTPs on the checkout page!",
  },

  // --- FAKE LOGIN PAGES ---
  {
    id: "tc-login-1",
    type: "FAKE LOGIN PAGE",
    mode: "alert",
    title: "Identify the Legitimate Login URL",
    artifact: "A login redirect appeared asking for your primary email password.",
    prompt: "Which URL is safe and legitimate?",
    timeLimit: 12,
    choices: [
      { label: "http://accounts.g00gle.security-login.tk", correct: false },
      { label: "https://accounts.google.com/signin", correct: true },
      { label: "https://google.com.verify-user.net/auth", correct: false },
    ],
    tip: "Always check the real root domain right before the first single slash (/)!",
  },
  {
    id: "tc-login-2",
    type: "FAKE LOGIN PAGE",
    mode: "alert",
    title: "Spoofed Payment Portal",
    artifact: "A checkout page asks you to sign into PayPal to confirm a refund.",
    prompt: "Spot the ONLY real domain below:",
    timeLimit: 11,
    choices: [
      { label: "https://paypa1-resolution-center.com", correct: false },
      { label: "https://paypal-secure.check-refund.xyz", correct: false },
      { label: "https://www.paypal.com/myaccount", correct: true },
    ],
    tip: "Watch out for number '1' replacing letter 'l' (homograph/typosquat attack)!",
  },
  {
    id: "tc-login-3",
    type: "FAKE LOGIN PAGE",
    mode: "alert",
    title: "GitHub SSO Spoof Check",
    artifact: "An email urges you to re-authenticate your developer token.",
    prompt: "Which login link is genuine?",
    timeLimit: 11,
    choices: [
      { label: "https://github.com/login", correct: true },
      { label: "https://github-sso.auth-portal.co", correct: false },
      { label: "http://login.github.verify.top", correct: false },
    ],
    tip: "Subdomains like 'login.github.verify.top' belong to verify.top — NOT GitHub!",
  },

  // --- SUSPICIOUS DOWNLOADS ---
  {
    id: "tc-dl-1",
    type: "SUSPICIOUS DOWNLOAD",
    mode: "alert",
    title: "Unexpected Attachment Intercepted",
    artifact: "FILE: Salary_Bonus_2026.pdf.exe (2.4 MB)\nSOURCE: unknown-hr@mail-drop.ru",
    prompt: "Notice the double file extension! What do you do?",
    timeLimit: 10,
    choices: [
      { label: "Quarantine & delete — double .pdf.exe hides malware", correct: true },
      { label: "Double-click to preview inside Notepad", correct: false },
      { label: "Disable antivirus and open it", correct: false },
    ],
    tip: "Files ending in .pdf.exe are executable programs disguised as documents!",
  },
  {
    id: "tc-dl-2",
    type: "SUSPICIOUS DOWNLOAD",
    mode: "alert",
    title: "Free Game Mod Notification",
    artifact: "PROMPT: 'Unlock All Skins! Download FreeNitro_Crack.apk & allow Unknown Sources.'",
    prompt: "Safe cybersecurity decision?",
    timeLimit: 10,
    choices: [
      { label: "Enable Unknown Sources and install right away", correct: false },
      { label: "Reject download — sideloaded cracks bundle trojans", correct: true },
      { label: "Sign in with Google inside the mod app", correct: false },
    ],
    tip: "Sideloaded cracked APKs frequently contain spyware and token stealers!",
  },

  // --- FAKE PRIZE MESSAGES ---
  {
    id: "tc-prize-1",
    type: "FAKE PRIZE SCAM",
    mode: "alert",
    title: "Mega Lottery Winner Notice",
    artifact: "🎉 CONGRATS! You won an iPhone 18 Pro + $10,000! Enter your OTP to claim within 60s!",
    prompt: "Choose your cyber defense action:",
    timeLimit: 10,
    choices: [
      { label: "Enter OTP quickly before timer hits zero", correct: false },
      { label: "Share the win link with 5 contacts to unlock", correct: false },
      { label: "Close & report scam — real giveaways never ask for OTP", correct: true },
    ],
    tip: "Chain-message prizes and OTP claims are always social-engineering traps!",
  },
  {
    id: "tc-prize-2",
    type: "FAKE PRIZE SCAM",
    mode: "alert",
    title: "QR Code Cashback Scam",
    artifact: "MESSAGE: 'Scan this QR code and enter your UPI PIN to RECEIVE ₹5,000 cashback!'",
    prompt: "Is scanning this QR safe?",
    timeLimit: 10,
    choices: [
      { label: "Yes, scan it to collect the cashback", correct: false },
      { label: "NO! You NEVER enter a PIN to RECEIVE money — block!", correct: true },
      { label: "Try with a smaller amount first", correct: false },
    ],
    tip: "UPI PIN / QR payment authorizations ONLY send money OUT — never receive!",
  },

  // --- PASSWORD SECURITY CHALLENGES ---
  {
    id: "tc-pw-1",
    type: "PASSWORD LAB",
    mode: "password",
    title: "Select the Strongest Password",
    artifact: "Defend the vault by choosing the password with the highest entropy:",
    prompt: "Pick the ONLY cryptographically strong choice:",
    timeLimit: 12,
    choices: [
      { label: "P@ssw0rd2026", correct: false },
      { label: "Orbit!River#742$Falcon", correct: true },
      { label: "sashmitha1234", correct: false },
    ],
    tip: "Random multi-word passphrases with symbols crush dictionary patterns!",
  },
  {
    id: "tc-pw-2",
    type: "PASSWORD LAB",
    mode: "password",
    title: "Upgrade Weak Admin Credentials",
    artifact: "Router audit flagged weak default login. Pick the safest replacement:",
    prompt: "Which passphrase should protect the router?",
    timeLimit: 12,
    choices: [
      { label: "admin2026", correct: false },
      { label: "qwerty12345678", correct: false },
      { label: "N3on$Shield_92!Matrix&Q", correct: true },
    ],
    tip: "Length (16+ chars) + unpredictability defeats both dictionary and brute-force attacks!",
  },
  {
    id: "tc-pw-3",
    type: "PASSWORD LAB",
    mode: "password",
    title: "Spotting Credential Reuse",
    artifact: "Your gaming forum just leaked passwords in plaintext!",
    prompt: "What is the single best recovery step?",
    timeLimit: 11,
    choices: [
      { label: "Change that password everywhere it was reused + turn on 2FA", correct: true },
      { label: "Do nothing since it was only a game forum", correct: false },
      { label: "Add a '!' at the end of the same password", correct: false },
    ],
    tip: "Adding one symbol doesn't beat automated credential-stuffing bots!",
  },
]);
