// ==================== BB84 QKD Protocol Simulator ====================

// ==================== CONSTANTS ====================
const BASIS_RECTILINEAR = '+';
const BASIS_DIAGONAL = '×';
const BASES = [BASIS_RECTILINEAR, BASIS_DIAGONAL];

// ==================== UTILITY FUNCTIONS ====================

/** Generate a random bit (0 or 1) */
function randomBit() {
    return Math.random() < 0.5 ? 0 : 1;
}

/** Generate a random basis */
function randomBasis() {
    return BASES[Math.floor(Math.random() * 2)];
}

/** Generate a random bit string of given length */
function generateRandomBitString(length) {
    return Array.from({ length }, () => randomBit());
}

/** Generate a random basis sequence of given length */
function generateRandomBases(length) {
    return Array.from({ length }, () => randomBasis());
}

// ==================== ALICE: STATE INITIALIZATION ====================

/**
 * Alice generates a random bit string and random bases.
 * She encodes each bit using the chosen basis as a polarized photon.
 */
function aliceInitialize(numBits) {
    const bits = generateRandomBitString(numBits);
    const bases = generateRandomBases(numBits);
    return { bits, bases };
}

// ==================== QUANTUM CHANNEL CLASS ====================

/**
 * QuantumChannel represents the transmission of photons.
 * If Eve is active, she intercepts and measures photons in random bases.
 */
class QuantumChannel {
    constructor(eveActive = false) {
        this.eveActive = eveActive;
        this.eveBases = [];
        this.eveMeasuredBits = [];
    }

    /**
     * Transmit photons from Alice to Bob.
     * If Eve is active, she intercepts, measures, and forwards.
     * @param {number[]} aliceBits - Alice's original bits
     * @param {string[]} aliceBases - Alice's encoding bases
     * @returns {number[]} - The bits that Bob will receive (potentially disturbed by Eve)
     */
    transmit(aliceBits, aliceBases) {
        const numBits = aliceBits.length;

        if (!this.eveActive) {
            // No eavesdropper: photons pass through undisturbed
            return [...aliceBits];
        }

        // Eve intercepts
        this.eveBases = generateRandomBases(numBits);
        this.eveMeasuredBits = [];

        const forwardedBits = [];

        for (let i = 0; i < numBits; i++) {
            if (this.eveBases[i] === aliceBases[i]) {
                // Eve's basis matches Alice's: Eve gets the correct bit
                this.eveMeasuredBits.push(aliceBits[i]);
                forwardedBits.push(aliceBits[i]);
            } else {
                // Eve's basis doesn't match: Eve gets a random result
                const randomResult = randomBit();
                this.eveMeasuredBits.push(randomResult);
                // Eve re-encodes in her basis and sends to Bob
                // This disturbs the quantum state
                forwardedBits.push(randomResult);
            }
        }

        return forwardedBits;
    }
}

// ==================== BOB'S MEASUREMENT ====================

/**
 * Bob randomly chooses bases and measures incoming photons.
 * @param {number[]} receivedBits - Bits received from channel (possibly disturbed)
 * @param {string[]} aliceBases - Alice's original bases (Bob doesn't know these yet)
 * @returns {{ bobBases: string[], bobMeasuredBits: number[] }}
 */
function bobMeasure(receivedBits, aliceBases) {
    const numBits = receivedBits.length;
    const bobBases = generateRandomBases(numBits);
    const bobMeasuredBits = [];

    for (let i = 0; i < numBits; i++) {
        if (bobBases[i] === aliceBases[i]) {
            // Correct basis: Bob gets the correct bit (from whatever was sent)
            bobMeasuredBits.push(receivedBits[i]);
        } else {
            // Wrong basis: Bob gets a random result
            bobMeasuredBits.push(randomBit());
        }
    }

    return { bobBases, bobMeasuredBits };
}

// ==================== SIFTING LOGIC ====================

/**
 * Alice and Bob compare bases over a public channel.
 * They keep only bits where their bases match.
 * @returns {{ aliceSifted, bobSifted, matchIndices }}
 */
function siftKeys(aliceBits, aliceBases, bobBases, bobMeasuredBits) {
    const aliceSifted = [];
    const bobSifted = [];
    const matchIndices = [];

    for (let i = 0; i < aliceBits.length; i++) {
        if (aliceBases[i] === bobBases[i]) {
            aliceSifted.push(aliceBits[i]);
            bobSifted.push(bobMeasuredBits[i]);
            matchIndices.push(i);
        }
    }

    return { aliceSifted, bobSifted, matchIndices };
}

// ==================== ERROR ANALYSIS ====================

/**
 * Calculate the Quantum Bit Error Rate (QBER).
 * Compare Alice's and Bob's sifted keys.
 */
function calculateQBER(aliceSifted, bobSifted) {
    if (aliceSifted.length === 0) return { qber: 0, errors: 0, errorPositions: [] };

    let errors = 0;
    const errorPositions = [];

    for (let i = 0; i < aliceSifted.length; i++) {
        if (aliceSifted[i] !== bobSifted[i]) {
            errors++;
            errorPositions.push(i);
        }
    }

    const qber = errors / aliceSifted.length;
    return { qber, errors, errorPositions };
}

// ==================== SIMULATION RUNNER ====================

let simulationData = null;

function runSimulation() {
    const bitLength = parseInt(document.getElementById('bitLength').value);
    const eveActive = document.getElementById('eveToggle').value === 'on';
    const qberThreshold = parseFloat(document.getElementById('qberThreshold').value);

    // Disable button during animation
    const runBtn = document.getElementById('runBtn');
    runBtn.classList.add('btn-running');
    runBtn.textContent = '⏳ Simulating...';

    // Show/hide Eve in visualization
    document.getElementById('eveParty').style.display = eveActive ? 'flex' : 'none';
    document.getElementById('quantumChannel2').style.display = eveActive ? 'block' : 'none';

    // Animate photons
    animatePhotons(eveActive);

    // Run simulation after animation
    setTimeout(() => {
        // Step 1: Alice initializes
        const alice = aliceInitialize(bitLength);

        // Step 2: Quantum channel (with optional Eve)
        const channel = new QuantumChannel(eveActive);
        const receivedBits = channel.transmit(alice.bits, alice.bases);

        // Step 3: Bob measures
        const bob = bobMeasure(receivedBits, alice.bases);

        // Step 4: Sifting
        const sifted = siftKeys(alice.bits, alice.bases, bob.bobBases, bob.bobMeasuredBits);

        // Step 5: Error analysis
        const errorAnalysis = calculateQBER(sifted.aliceSifted, sifted.bobSifted);

        // Step 6: Determine final key
        // Use half the sifted key for error checking, other half as final key
        const checkSampleSize = Math.floor(sifted.aliceSifted.length / 2);
        const finalKeyBits = sifted.aliceSifted.slice(checkSampleSize);
        const isSecure = errorAnalysis.qber < qberThreshold;

        // Store simulation data
        simulationData = {
            bitLength,
            eveActive,
            qberThreshold,
            alice,
            channel,
            bob,
            sifted,
            errorAnalysis,
            finalKeyBits,
            checkSampleSize,
            isSecure
        };

        // Update UI
        displayResults(simulationData);

        // Re-enable button
        runBtn.classList.remove('btn-running');
        runBtn.textContent = '⚛️ Run Protocol';
    }, 4500);
}

function resetSimulation() {
    simulationData = null;

    // Hide results
    document.getElementById('resultsPanel').style.display = 'none';
    document.getElementById('noResults').style.display = 'block';
    document.getElementById('statsPanel').style.display = 'none';

    // Reset visualization
    document.getElementById('aliceKeyDisplay').textContent = 'Waiting...';
    document.getElementById('bobKeyDisplay').textContent = 'Waiting...';
    document.getElementById('eveKeyDisplay').textContent = 'Intercepting...';
    document.getElementById('eveParty').style.display = 'none';
    document.getElementById('quantumChannel2').style.display = 'none';
}

// ==================== PHOTON ANIMATION ====================

function animatePhotons(eveActive) {
    const photons = ['photon1', 'photon2' , 'photon3', 'photon4', 'photon5', 'photon6', 'photon7', 'photon8', 'photon9'];
    if (eveActive) photons.push('photon10');

    photons.forEach((id, index) => {
        const photon = document.getElementById(id);
        if (photon) {
            setTimeout(() => {
                photon.classList.add('active');
                setTimeout(() => photon.classList.remove('active'), 2000);
            }, index * 400);
        }
    });
}

// ==================== DISPLAY RESULTS ====================

function displayResults(data) {
    const {
        bitLength, eveActive, qberThreshold,
        alice, channel, bob, sifted,
        errorAnalysis, finalKeyBits, checkSampleSize, isSecure
    } = data;

    // Show panels
    document.getElementById('resultsPanel').style.display = 'flex';
    document.getElementById('noResults').style.display = 'none';
    document.getElementById('statsPanel').style.display = 'grid';

    // Update stats
    document.getElementById('statInitialBits').textContent = bitLength;
    document.getElementById('statSiftedBits').textContent = sifted.aliceSifted.length;
    document.getElementById('statQBER').textContent = (errorAnalysis.qber * 100).toFixed(1) + '%';
    document.getElementById('statQBER').style.color = errorAnalysis.qber > qberThreshold ? 'var(--accent-pink)' : 'var(--accent-cyan)';
    document.getElementById('statFinalKey').textContent = isSecure ? finalKeyBits.length : '0 (Aborted)';
    document.getElementById('statFinalKey').style.color = isSecure ? 'var(--accent-cyan)' : 'var(--accent-pink)';

    // Update visualization displays
    const aliceKeyShort = alice.bits.slice(0, 8).join('');
    const bobKeyShort = bob.bobMeasuredBits.slice(0, 8).join('');
    document.getElementById('aliceKeyDisplay').textContent = aliceKeyShort + '...';
    document.getElementById('bobKeyDisplay').textContent = bobKeyShort + '...';
    if (eveActive) {
        const eveKeyShort = channel.eveMeasuredBits.slice(0, 8).join('');
        document.getElementById('eveKeyDisplay').textContent = eveKeyShort + '...';
    }

    // Step 1: Alice's data
    document.getElementById('aliceBits').textContent = formatBitString(alice.bits);
    document.getElementById('aliceBases').textContent = alice.bases.join(' ');
    const aliceInfoEl = document.getElementById('aliceInfo');
    aliceInfoEl.innerHTML = `
        <span class="info-badge">📏 Length: ${bitLength} bits</span>
        <span class="info-badge">+ Rectilinear: ${alice.bases.filter(b => b === '+').length}</span>
        <span class="info-badge">× Diagonal: ${alice.bases.filter(b => b === '×').length}</span>
    `;

    // Step 2: Eve's data (if active)
    const eveSection = document.getElementById('eveSection');
    if (eveActive) {
        eveSection.style.display = 'block';
        document.getElementById('eveBases').textContent = channel.eveBases.join(' ');
        document.getElementById('eveMeasured').textContent = formatBitString(channel.eveMeasuredBits);
    } else {
        eveSection.style.display = 'none';
    }

    // Step 3: Bob's data
    document.getElementById('bobBases').textContent = bob.bobBases.join(' ');
    document.getElementById('bobMeasured').textContent = formatBitString(bob.bobMeasuredBits);

    // Step 4: Sifting
    const matchMap = alice.bases.map((b, i) => b === bob.bobBases[i] ? '✓' : '✗').join(' ');
    document.getElementById('basisMatch').innerHTML = formatMatchMap(alice.bases, bob.bobBases);
    document.getElementById('aliceSifted').textContent = formatBitString(sifted.aliceSifted);
    document.getElementById('bobSifted').textContent = formatBitString(sifted.bobSifted);
    document.getElementById('matchCount').innerHTML = `
        <span style="color: var(--accent-cyan); font-size: 18px; font-weight: 700;">${sifted.matchIndices.length}</span> 
        out of ${bitLength} bases matched (${((sifted.matchIndices.length / bitLength) * 100).toFixed(1)}%)
    `;

    // Step 5: Error analysis
    document.getElementById('errorPositions').innerHTML = errorAnalysis.errorPositions.length > 0
        ? `Errors at sifted positions: [${errorAnalysis.errorPositions.join(', ')}]`
        : '<span style="color: var(--accent-cyan);">No errors detected in sifted key! ✓</span>';

    document.getElementById('qberAnalysis').innerHTML = `
        Errors: <strong>${errorAnalysis.errors}</strong> / ${sifted.aliceSifted.length} sifted bits<br>
        QBER: <strong style="color: ${errorAnalysis.qber > qberThreshold ? 'var(--accent-pink)' : 'var(--accent-cyan)'};">${(errorAnalysis.qber * 100).toFixed(2)}%</strong><br>
        Threshold: ${(qberThreshold * 100).toFixed(0)}%<br>
        ${eveActive ? '<em style="color: var(--accent-pink);">Theory predicts ~25% QBER with eavesdropper</em>' : '<em style="color: var(--accent-cyan);">No eavesdropper — QBER should be ~0%</em>'}
    `;

    const qberVerdict = document.getElementById('qberVerdict');
    if (errorAnalysis.qber > qberThreshold) {
        qberVerdict.innerHTML = `
            <div class="verification-status failed">
                <span class="status-icon">🚨</span>
                <span>QBER ${(errorAnalysis.qber * 100).toFixed(2)}% exceeds threshold of ${(qberThreshold * 100).toFixed(0)}%. 
                <strong>Possible eavesdropping detected!</strong> Key exchange should be aborted.</span>
            </div>
        `;
    } else {
        qberVerdict.innerHTML = `
            <div class="verification-status verified">
                <span class="status-icon">✅</span>
                <span>QBER ${(errorAnalysis.qber * 100).toFixed(2)}% is below threshold of ${(qberThreshold * 100).toFixed(0)}%. 
                <strong>Channel appears secure.</strong></span>
            </div>
        `;
    }

    // Step 6: Final key
    if (isSecure) {
        document.getElementById('finalKey').textContent = formatBitString(finalKeyBits);
        document.getElementById('keyStats').innerHTML = `
            Initial bits: ${bitLength}<br>
            Sifted key: ${sifted.aliceSifted.length} bits<br>
            Sample checked: ${checkSampleSize} bits<br>
            <strong style="color: var(--accent-cyan);">Final secure key: ${finalKeyBits.length} bits</strong><br>
            Efficiency: ${((finalKeyBits.length / bitLength) * 100).toFixed(1)}%
        `;
        document.getElementById('finalVerdict').innerHTML = `
            <div class="verification-status verified">
                <span class="status-icon">🔐</span>
                <span><strong>Key exchange successful!</strong> Alice and Bob now share a ${finalKeyBits.length}-bit secret key 
                that is provably secure against eavesdropping.</span>
            </div>
        `;
    } else {
        document.getElementById('finalKey').innerHTML = '<span style="color: var(--accent-pink);">❌ KEY EXCHANGE ABORTED — Eavesdropping detected</span>';
        document.getElementById('keyStats').innerHTML = `
            Initial bits: ${bitLength}<br>
            Sifted key: ${sifted.aliceSifted.length} bits<br>
            QBER: ${(errorAnalysis.qber * 100).toFixed(2)}% (above ${(qberThreshold * 100).toFixed(0)}% threshold)<br>
            <strong style="color: var(--accent-pink);">Final secure key: 0 bits (discarded)</strong><br>
            The protocol must be restarted on a new channel.
        `;
        document.getElementById('finalVerdict').innerHTML = `
            <div class="verification-status failed">
                <span class="status-icon">⚠️</span>
                <span><strong>Key exchange failed!</strong> The high QBER indicates the quantum channel was compromised. 
                All key material has been discarded. Alice and Bob must retry on a secure channel.</span>
            </div>
        `;
    }

    // Comparison table
    buildComparisonTable(data);

    // Trigger scroll animations
    setTimeout(() => {
        document.querySelectorAll('.scroll-animate').forEach(el => {
            el.classList.add('visible');
        });
    }, 100);

    // Scroll to results
    setTimeout(() => {
        document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
    }, 300);
}

// ==================== FORMATTING HELPERS ====================

function formatBitString(bits) {
    // Group bits in blocks of 4 for readability
    let result = '';
    for (let i = 0; i < bits.length; i++) {
        result += bits[i];
        if ((i + 1) % 4 === 0 && i < bits.length - 1) result += ' ';
    }
    return result;
}

function formatMatchMap(aliceBases, bobBases) {
    let html = '';
    for (let i = 0; i < aliceBases.length; i++) {
        const match = aliceBases[i] === bobBases[i];
        html += `<span class="${match ? 'basis-char-match' : 'basis-char-mismatch'}">${match ? '✓' : '✗'}</span>`;
        if ((i + 1) % 4 === 0 && i < aliceBases.length - 1) html += ' ';
    }
    return html;
}

function buildComparisonTable(data) {
    const { alice, bob, channel, sifted, eveActive } = data;
    const tbody = document.getElementById('comparisonBody');
    const maxRows = Math.min(alice.bits.length, 32);

    // Update header if Eve is active
    const thead = document.querySelector('#comparisonTable thead tr');
    if (eveActive) {
        thead.innerHTML = `
            <th>#</th>
            <th>Alice Bit</th>
            <th>Alice Basis</th>
            <th>Eve Basis</th>
            <th>Eve Bit</th>
            <th>Bob Basis</th>
            <th>Bob Bit</th>
            <th>Match</th>
            <th>Status</th>
        `;
    } else {
        thead.innerHTML = `
            <th>#</th>
            <th>Alice Bit</th>
            <th>Alice Basis</th>
            <th>Bob Basis</th>
            <th>Bob Bit</th>
            <th>Match</th>
            <th>Status</th>
        `;
    }

    let html = '';
    for (let i = 0; i < maxRows; i++) {
        const basisMatch = alice.bases[i] === bob.bobBases[i];
        const bitMatch = alice.bits[i] === bob.bobMeasuredBits[i];
        const isInSifted = sifted.matchIndices.includes(i);

        let statusHtml;
        if (!basisMatch) {
            statusHtml = '<span class="status-badge status-leave">Discarded</span>';
        } else if (bitMatch) {
            statusHtml = '<span class="status-badge status-active">✓ Correct</span>';
        } else {
            statusHtml = '<span class="status-badge status-pending">✗ Error</span>';
        }

        if (eveActive) {
            html += `
                <tr>
                    <td>${i + 1}</td>
                    <td>${alice.bits[i]}</td>
                    <td>${alice.bases[i]}</td>
                    <td>${channel.eveBases[i]}</td>
                    <td>${channel.eveMeasuredBits[i]}</td>
                    <td>${bob.bobBases[i]}</td>
                    <td>${bob.bobMeasuredBits[i]}</td>
                    <td>${basisMatch ? '<span style="color: var(--accent-cyan);">✓</span>' : '<span style="color: var(--accent-pink);">✗</span>'}</td>
                    <td>${statusHtml}</td>
                </tr>
            `;
        } else {
            html += `
                <tr>
                    <td>${i + 1}</td>
                    <td>${alice.bits[i]}</td>
                    <td>${alice.bases[i]}</td>
                    <td>${bob.bobBases[i]}</td>
                    <td>${bob.bobMeasuredBits[i]}</td>
                    <td>${basisMatch ? '<span style="color: var(--accent-cyan);">✓</span>' : '<span style="color: var(--accent-pink);">✗</span>'}</td>
                    <td>${statusHtml}</td>
                </tr>
            `;
        }
    }

    if (alice.bits.length > 32) {
        const colSpan = eveActive ? 9 : 7;
        html += `<tr><td colspan="${colSpan}" style="text-align: center; color: var(--text-secondary); font-style: italic;">... showing first 32 of ${alice.bits.length} bits ...</td></tr>`;
    }

    tbody.innerHTML = html;
}

// ==================== SCROLL ANIMATION OBSERVER ====================

document.addEventListener('DOMContentLoaded', function () {
    // Scroll animation
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.scroll-animate').forEach(el => {
        observer.observe(el);
    });

    // Mobile nav toggle
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.querySelector('.nav-menu');
    if (navToggle) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }

    // Close mobile nav on link click
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
        });
    });
});