// English documentation. Same chapter ids, table-of-contents anchors and helpers as the Russian
// DOCS in index.html (chapterTag, psvCredit, docFigure, sourcesBlock, docCode); helpers run when
// a chapter is rendered, so they only need to exist by then.
window.DOCS_EN = {
    'intro-kinematics': {
        title: '01. Shooter kinematics and compression',
        toc: [
            { id: 'c1-wheel', label: 'Ball exit speed' },
            { id: 'c1-dual', label: 'One wheel or two' },
            { id: 'c1-comp', label: 'Compression and slip' },
            { id: 'c1-motor', label: 'Motor and gearing' },
            { id: 'sources', label: 'Sources' }
        ],
        html: () => `
            ${chapterTag('01', 'kinematics')}
            <h1 class="text-3xl sm:text-4xl font-bold text-graphite dark:text-white">Shooter kinematics and compression</h1>
            <p>The first thing to know about a shooter: the ball leaves slower than the wheel's rim. If you compute the speed as "RPM × radius", you get roughly twice the real number, and the whole aiming table is off.</p>

            <h2 id="c1-wheel">Ball exit speed</h2>
            <p>In a shooter with one wheel and a hood, the ball is squeezed between the spinning rim and a fixed surface. The side of the ball touching the wheel moves at rim speed; the side touching the hood stands still. If the ball rolls without slipping, its centre moves at the average of those two points, half the rim speed, and the ball also gets spin of its own.</p>
            <div class="formula-panel">
                v<sub>rim</sub> = RPM · 2π / 60 · D<sub>wheel</sub> / 2<br>
                v₀ ≈ 0.5 · η · v<sub>rim</sub> &nbsp;&nbsp;(one wheel + hood)<br>
                ω<sub>ball</sub> ≈ v₀ / r<sub>ball</sub>
            </div>
            <p>The factor η covers slip and deformation losses. It can't be computed in advance, only measured: film a shot at a high frame rate next to a ruler, or measure the range and fit η in the simulator until the arc matches. The simulator starts at 0.72.</p>
            <p>Example: 3300 RPM and a 96 mm wheel give a rim speed of 16.6 m/s; with η = 0.72 the ball leaves at about 6.0 m/s.</p>

            <h2 id="c1-dual">One wheel or two</h2>
            <p>If a second wheel spinning the other way at the same speed replaces the hood, both sides of the ball are pushed forward. The ball speed gets close to the rim speed and the spin almost disappears. The simulator uses a factor of 0.82 instead of 0.5 for this layout.</p>
            <table>
                <tr><th>Layout</th><th>Ball speed</th><th>Spin</th><th>Keep in mind</th></tr>
                <tr><td>Wheel + hood</td><td>≈ half the rim</td><td>strong, ω ≈ v₀/r</td><td>Needs high RPM; spin affects the arc and the bounce</td></tr>
                <tr><td>Two counter-rotating wheels</td><td>close to the rim</td><td>almost none</td><td>Two motors or a gear train; the wheel speeds must match</td></tr>
                <tr><td>Two wheels at different speeds</td><td>in between</td><td>adjustable</td><td>Spin can be controlled, but tuning is harder</td></tr>
            </table>

            <h2 id="c1-comp">Compression and slip</h2>
            <p>Compression is how much smaller the gap between the wheel and the hood is than the ball. The hood sets the direction and presses the ball onto the wheel for steady contact. Too much compression damages balls and drops the RPM more; too little lets the ball slip and scatters the range.</p>
            <p>There is no universal number: it depends on how stiff the ball and the wheel are and how long the contact arc is. The harder the ball, the softer the wheel should be. Where to start:</p>
            <ul>
                <li>Start with a little compression (a few millimetres on a 71 mm ball) and change it in steps, checking the spread of 10 shots in a row.</li>
                <li>Make the hood adjustable (slots or spacers) so you don't have to reprint parts.</li>
                <li>In its DECODE season tips, REV reports that 115 mm from the flywheel axle to the hood worked best in their tests. That is their design, not a rule, but a good starting point for a ball of similar size.</li>
            </ul>

            <h2 id="c1-motor">Motor and gearing</h2>
            <p>FTC flywheels usually use an ungeared motor of about 6000 RPM free speed (for example goBILDA 5203 1:1 or a bare REV HD Hex) with a 28-count encoder. Keep the working RPM well below free speed: close to the maximum, the controller has no voltage left to recover quickly after a shot.</p>
            <div class="doc-note">Need more ball speed at moderate RPM? Use a bigger wheel: rim speed grows with the diameter. Its moment of inertia grows too, and so does the spin-up time.</div>

            ${sourcesBlock(['firstLaunchers', 'firstwiki', 'revTips', 'mbhs', 'gm0'])}
        `
    },
    'ballistics-rk4': {
        title: '02. POLLEN ballistics and RK4',
        toc: [
            { id: 'c2-ball', label: 'The POLLEN ball' },
            { id: 'c2-drag', label: 'Air drag' },
            { id: 'c2-eq', label: 'Equations of flight' },
            { id: 'c2-rk4', label: 'How RK4 computes it' },
            { id: 'c2-calib', label: 'Calibrating on the field' },
            { id: 'sources', label: 'Sources' }
        ],
        html: () => `
            ${chapterTag('02', 'ballistics')}
            <h1 class="text-3xl sm:text-4xl font-bold text-graphite dark:text-white">POLLEN ballistics and RK4</h1>
            <p>The school parabola works for heavy, smooth projectiles. POLLEN is light, large and full of holes, so the air shortens and lowers its path noticeably within two metres.</p>

            <h2 id="c2-ball">The POLLEN ball</h2>
            <p>FIRST describes POLLEN as plastic balls about 3 inches across, similar to the ARTIFACTs from DECODE. The official field CAD gives 2.8″ (71 mm), and AndyMark lists 24.9 g. The simulator uses 71 mm and 26 g; the mass difference is within the spread between ball batches and wear.</p>

            <h2 id="c2-drag">Air drag</h2>
            <p>Perforated balls are less studied than solid ones, and wind-tunnel measurements are almost nonexistent. What is known:</p>
            <ul>
                <li>From measured pickleball trajectories (Steyn et al., 2025, summarised by Tennis Warehouse) the average C<sub>d</sub> is about 0.30.</li>
                <li>A flight model on arXiv uses C<sub>d</sub> = 0.6 by analogy with a wiffle ball.</li>
            </ul>
            <p>The simulator defaults to C<sub>d</sub> = 0.58, a conservative estimate near the upper end. At 6 m/s that is a deceleration of about 2 m/s², roughly a fifth of g. If balls on the field fly farther than in the simulator, your C<sub>d</sub> is probably closer to 0.3.</p>

            <h2 id="c2-eq">Equations of flight</h2>
            <div class="formula-panel">
                F<sub>drag</sub> = ½ · ρ · C<sub>d</sub> · A · v², &nbsp; against the velocity<br>
                S = r · ω / v &nbsp; (spin parameter)<br>
                F<sub>Magnus</sub> = ½ · ρ · C<sub>L</sub>(S) · A · v², &nbsp; perpendicular to the velocity<br>
                a = (F<sub>drag</sub> + F<sub>Magnus</sub>) / m − g
            </div>
            <p>ρ = 1.225 kg/m³ (sea-level air), A = π·r² ≈ 0.00396 m². The ball's spin decays in flight; the model uses 28% per second.</p>

            <h2 id="c2-rk4">How RK4 computes it</h2>
            <p>The ball's acceleration depends on its speed, so the path can't be written as one formula; it is computed in steps. The 4th-order Runge–Kutta method estimates the acceleration four times per step (at the start, twice in the middle and at the end) and takes a weighted average. With a 2 ms step (500 Hz) the error over a two-metre arc is far below a millimetre, so the accuracy depends on the model's constants, not the integrator.</p>
            <p>On the 3D field the ball flies in the Rapier physics engine (1/120 s step) with the same drag and Magnus forces. After the first contact (basket, wall, floor) contacts and friction take over.</p>

            <h2 id="c2-calib">Calibrating on the field</h2>
            <ol>
                <li>Put the robot at a known distance with the RPM settled.</li>
                <li>Take 10 shots and mark the average landing point on the tiles.</li>
                <li>Set the same RPM, angle and distance in the simulator. Fit η first (it shifts the whole arc), then C<sub>d</sub> (it matters more for long shots).</li>
                <li>Check at a second distance. If it matches there too, you can trust the model for the aiming table.</li>
            </ol>

            ${sourcesBlock(['fieldElements', 'andymark', 'pickleAero', 'pickleArxiv', 'matchSim'])}
        `
    },
    'spin-physics': {
        title: '03. Spin, the HIVE and BIOBUZZ rules',
        toc: [
            { id: 'c3-dir', label: 'Where spin comes from' },
            { id: 'c3-magnus', label: 'The Magnus effect' },
            { id: 'c3-hive', label: 'How the HIVE works' },
            { id: 'c3-rules', label: 'What matters for a shooter' },
            { id: 'sources', label: 'Sources' }
        ],
        html: () => `
            ${chapterTag('03', 'spin and HIVE')}
            <h1 class="text-3xl sm:text-4xl font-bold text-graphite dark:text-white">Spin, the HIVE and BIOBUZZ rules</h1>

            <h2 id="c3-dir">Where spin comes from</h2>
            <p>The spin direction depends on which side of the ball the wheel is on and which side the hood is on:</p>
            <table>
                <tr><th>Layout</th><th>Spin</th><th>In the simulator</th></tr>
                <tr><td>Wheel under the ball, hood on top (the ball goes over the wheel)</td><td>backspin</td><td>Overshooter</td></tr>
                <tr><td>Wheel over the ball, support underneath (the ball goes under the wheel)</td><td>topspin / frontspin</td><td>Undershooter</td></tr>
                <tr><td>Two wheels at equal speed</td><td>almost none</td><td>Dual-Wheel</td></tr>
            </table>
            <p>The side of the ball that touched the wheel moves faster than the centre and the side at the hood moves slower, so the ball spins toward the wheel.</p>

            <h2 id="c3-magnus">The Magnus effect</h2>
            <p>A spinning ball drags air along on one side and slows it on the other, which creates a sideways force. Backspin lifts the ball: the arc gets flatter and longer. Topspin pushes it down: the arc is shorter and steeper, and the ball enters the basket at a larger angle.</p>
            <p>For pickleballs, trajectory measurements give C<sub>L</sub> ≈ 0.195·S. The simulator uses C<sub>L</sub> = 0.36·S/(0.5+S): stronger at low spin and saturating at high spin. A hooded shooter launches with S around 1, so the Magnus force is significant and can't be ignored.</p>

            <h2 id="c3-hive">How the HIVE works</h2>
            <p>The HIVE stands in the middle of the field. Each alliance has its own rocking tray with two CELLs. The tray is stable in two positions: one CELL faces up and the other down. When enough weight collects in the upper CELL, the tray tips (TIP) and whatever is in the lower CELL spills onto the field.</p>
            <ul>
                <li>The Event Field Setup Guide calibrates every HIVE to tip at 8 POLLEN or at 3 POLLEN + 3 NECTAR. By weight these are about the same: a NECTAR is roughly 1.66 times heavier than a POLLEN.</li>
                <li>From the field CAD, the tray axle is about 1.12 m high and the top of the upper CELL about 1.68 m. Aim at the open part of the CELL around 1.4 m.</li>
            </ul>

            <h2 id="c3-rules">What matters for a shooter</h2>
            <table>
                <tr><th>Event</th><th>Points</th></tr>
                <tr><td>HIVE TIP (AUTO or TELEOP)</td><td>20</td></tr>
                <tr><td>Element at rest in the upper CELL at the end of the match</td><td>2</td></tr>
                <tr><td>LEAVE (AUTO only)</td><td>3</td></tr>
                <tr><td>PARK (AUTO and TELEOP)</td><td>5</td></tr>
            </table>
            <ul>
                <li>A robot may control at most 4 scoring elements at a time (G407), which is why the simulator's burst is 3 balls, with a margin.</li>
                <li>AUTO lasts 30 seconds and TELEOP 2 minutes.</li>
                <li>A TIP is worth far more than CELL points: it matters more to hit reliably in series and tip the tray than to drop balls in one at a time.</li>
            </ul>
            <div class="doc-note">The numbers come from the Competition Manual (TU01) via our simulator's rules module. Check the latest manual and Team Updates before events.</div>

            ${sourcesBlock(['manual', 'fieldElements', 'pickleAero', 'firstLaunchers', 'matchSim'])}
        `
    },
    'motor-control-basics': {
        title: '04. Why your robot needs a controller',
        toc: [
            { id: 'c4-why', label: 'Why setPower doesn\'t hold speed' },
            { id: 'c4-words', label: 'The words you need' },
            { id: 'c4-ffb', label: 'Feedforward vs. feedback' },
            { id: 'sources', label: 'Sources' }
        ],
        html: () => `
            ${chapterTag('04', 'motor control')}
            <h1 class="text-3xl sm:text-4xl font-bold text-graphite dark:text-white">Why your robot needs a controller</h1>
            ${psvCredit()}

            <h2 id="c4-why">Why setPower doesn't hold speed</h2>
            <p><code>motor.setPower(0.6)</code> does not mean "spin at 60% speed". It means "send about 60% of the battery's voltage right now", and the speed you get changes from match to match. A controller is a small piece of code that fixes this: many times per second, it picks the power that makes the mechanism do what you asked.</p>
            <p>Picture a flywheel shooter. At practice, <code>setPower(0.6)</code> on a fresh battery scored every ball. At the event, the same number misses, because three things changed:</p>
            <ul>
                <li><b>The battery.</b> A fresh battery gives more voltage than a tired one, and the voltage drops further while the drivetrain and intake are working.</li>
                <li><b>Friction.</b> Belts, bearings and gears drag differently as they wear, warm up or get dirty.</li>
                <li><b>The load.</b> Every ball you shoot takes energy from the wheel and slows it down.</li>
            </ul>
            <p>Each of these changes the wheel's speed, and a different speed sends the ball somewhere else. A controller predicts or notices these changes and corrects the power by itself, so the wheel holds the speed you asked for.</p>
            <p>Every FTC controller is built from two ideas: <b>feedforward</b> (predict the power you need) and <b>feedback</b> (measure the mistake and correct it). The next chapters explain both, then combine them into the controller we recommend for shooters: <b>PSV</b>, a P term plus kS and kV feedforward, with voltage compensation. No advanced math is needed: if you can read <code>power = kV * targetSpeed</code>, you can follow every section.</p>

            <h2 id="c4-words">The words you need</h2>
            <table>
                <tr><th>Word</th><th>What it means</th><th>Flywheel example</th></tr>
                <tr><td>Target (setpoint)</td><td>The value you want</td><td>2000 ticks per second</td></tr>
                <tr><td>Measurement</td><td>What the sensor says right now</td><td><code>shooter.getVelocity()</code> returns 1850</td></tr>
                <tr><td>Error</td><td>Target minus measurement</td><td>2000 − 1850 = 150 (too slow)</td></tr>
                <tr><td>Output (power)</td><td>The number you send to <code>setPower()</code>, from −1 to 1</td><td>0.72</td></tr>
                <tr><td>Loop</td><td>One pass of your code: read sensors, calculate, set power. It repeats many times per second</td><td>One run through <code>while (opModeIsActive())</code></td></tr>
                <tr><td>Ticks per second</td><td>Encoder speed. A goBILDA 6000 RPM motor gives 28 ticks per revolution</td><td>28 × 6000 ÷ 60 = 2800 ticks/s</td></tr>
                <tr><td>Gain (coefficient)</td><td>A number you tune that says how strongly one part of the controller reacts</td><td>kP, kS, kV</td></tr>
                <tr><td>Saturation</td><td>The output can't go past ±1. Asking for 1.3 still gives 1.0</td><td>Full power during spin-up</td></tr>
                <tr><td>Steady-state error</td><td>The error that is left once everything settles</td><td>Wheel settles at 1900 instead of 2000</td></tr>
                <tr><td>Disturbance</td><td>Anything from outside that pushes the system off target</td><td>A ball passing through, the battery sagging</td></tr>
            </table>
            <p>To convert ticks per second to RPM: <code>rpm = ticksPerSecond / ticksPerRev * 60</code>. Pick one unit and use it everywhere: mixing RPM and ticks per second is a common reason gains "don't work". The simulator on this site uses RPM; the code in this section uses ticks per second.</p>

            <h2 id="c4-ffb">Feedforward vs. feedback</h2>
            <p>Feedforward predicts the power from the target alone. Feedback measures the error and corrects it. Good FTC controllers use both: feedforward does most of the work, and feedback cleans up whatever the prediction missed.</p>
            <p>Think of driving a car at 60 km/h:</p>
            <ul>
                <li><b>Feedforward:</b> from experience, you know roughly how far to press the pedal for 60 km/h on a flat road. You press it there before the speedometer says anything.</li>
                <li><b>Feedback:</b> you watch the speedometer. At 55 you press a little more; at 65 you ease off.</li>
            </ul>
            <p>Going uphill, the usual pedal position is no longer enough. Feedforward alone would slowly lose speed, because it can't see the hill. Feedback notices the drop and adds gas, but only after the car has already slowed down. Together they give you both: the right pedal position immediately, plus a correction for the hill.</p>
            <table>
                <tr><th></th><th>Feedforward (open loop)</th><th>Feedback (closed loop)</th></tr>
                <tr><td>Looks at</td><td>Only the target</td><td>The error: target − measurement</td></tr>
                <tr><td>Needs a sensor</td><td>No</td><td>Yes, usually the motor encoder</td></tr>
                <tr><td>When it acts</td><td>Immediately, before any error</td><td>Only after an error appears</td></tr>
                <tr><td>Handles surprises (shots, battery sag, wear)</td><td>No, it can't see them</td><td>Yes, that is its whole job</td></tr>
                <tr><td>Sensor noise</td><td>Not affected</td><td>Passes noise to the motor (D the most)</td></tr>
                <tr><td>FTC examples</td><td>kS, kV, kA, kG</td><td>P, I, D, bang-bang, Take-Back-Half</td></tr>
            </table>
            <p>gm0 makes the same point: feedforward ignores sensor noise but can't correct errors well, so it is paired with a feedback loop such as PID.</p>
            ${docFigure('psv-loop.png', 'The PSV control loop: the target feeds both halves at once, feedforward and feedback, and the encoder closes the loop by sending the measured speed back to the error.')}

            ${sourcesBlock(['gm0Loops', 'wpilibFly', 'gobilda5203'])}
        `
    },
    'pid-feedback': {
        title: '05. Feedback: the PID controller',
        toc: [
            { id: 'c5-pid', label: 'The three PID terms' },
            { id: 'c5-p', label: 'P: the spring' },
            { id: 'c5-i', label: 'I: the memory' },
            { id: 'c5-d', label: 'D: the shock absorber' },
            { id: 'c5-code', label: 'PID in code and tuning' },
            { id: 'sources', label: 'Sources' }
        ],
        html: () => `
            ${chapterTag('05', 'PID')}
            <h1 class="text-3xl sm:text-4xl font-bold text-graphite dark:text-white">Feedback: the PID controller</h1>
            ${psvCredit()}

            <h2 id="c5-pid">The three PID terms</h2>
            <p>A PID controller turns the error into power in three ways. P reacts to how big the error is now, I to how long it has lasted, and D to how fast it is changing. The output is the three added together:</p>
            <div class="formula-panel">output = kP · e + kI · Σ e·Δt + kD · (e − e<sub>last</sub>) / Δt</div>
            <p>Here e is the error, Δt is the time since the last loop, and kP, kI and kD are the gains you tune. A gain of zero switches its term off, so a "P controller" is just kP × error.</p>
            <table>
                <tr><th>Term</th><th>Reacts to</th><th>Fixes</th><th>Too much causes</th></tr>
                <tr><td>P</td><td>How big the error is now</td><td>Most of the error, quickly</td><td>Overshoot, oscillation, jitter</td></tr>
                <tr><td>I</td><td>How long the error has lasted</td><td>Small leftover error</td><td>Windup, big overshoot, slow wobble</td></tr>
                <tr><td>D</td><td>How fast the error is changing</td><td>Overshoot when the mechanism moves</td><td>Amplified noise, a twitchy motor</td></tr>
            </table>

            <h2 id="c5-p">P: the spring</h2>
            <p>P pushes in proportion to the error: twice the error, twice the push. Think of a spring stretched between the mechanism and its target.</p>
            <ul>
                <li><b>kP too low:</b> the mechanism is slow, and may stop short once the push gets weaker than friction.</li>
                <li><b>kP too high:</b> it overshoots and oscillates. With a noisy sensor, the motor buzzes and jitters.</li>
            </ul>
            <p>P alone has one big problem with flywheels. At zero error P gives zero power, but a spinning wheel needs power just to keep spinning. So the wheel settles below the target, at the speed where kP × error is exactly enough to keep it going (WPILib). Raising kP shrinks the gap but never closes it:</p>
            <table>
                <tr><th>kP (power per tick/s)</th><th>Wheel settles at</th><th>Steady-state error</th></tr>
                <tr><td>0.0002</td><td>700 ticks/s</td><td>65%</td></tr>
                <tr><td>0.002</td><td>1717 ticks/s</td><td>14%</td></tr>
                <tr><td>0.01</td><td>1937 ticks/s</td><td>3%</td></tr>
            </table>
            <p class="text-xs">Target 2000 ticks/s, for a wheel that needs 0.05 + 0.0003 × speed of power to hold a speed. Noise and delay are ignored here; on a real robot the last row would already shake.</p>

            <h2 id="c5-i">I: the memory</h2>
            <p>I adds up the error over time. If a small error refuses to go away, the sum keeps growing until the output is big enough to fix it.</p>
            <ul>
                <li><b>Good for:</b> mechanisms with a lot of friction that stop just short of the target.</li>
                <li><b>Danger, integral windup:</b> while the motor is maxed out or far from the target, the sum grows huge. The mechanism then overshoots badly while the sum unwinds.</li>
                <li><b>Fixes:</b> clamp the sum to a limit, reset it to zero when the target changes, and stop adding while the output is saturated. CTRL ALT FTC suggests starting with a limit where limit × kI is about 0.25.</li>
            </ul>
            <p>gm0 calls I the least important term in FTC: tune P and D first, and add I only if an error remains. For a flywheel, good kS and kV feedforward removes that error faster and without windup; WPILib's flywheel tutorial calls integral a laggy way to do it.</p>

            <h2 id="c5-d">D: the shock absorber</h2>
            <p>D reacts to how fast the error is changing. When the mechanism rushes toward the target, the error shrinks quickly, and D pushes back to brake before it overshoots.</p>
            <ul>
                <li><b>Good for:</b> position control of lifts, arms and turrets, where momentum carries the mechanism past the target.</li>
                <li><b>Not useful for:</b> holding a constant speed. If the target speed doesn't change, D has nothing to brake.</li>
                <li><b>Watch out:</b> D amplifies sensor noise, because noise changes quickly. A low-pass filter on the D term helps. When the target jumps, the error jumps too, so D spikes for one loop ("derivative kick"); calculating D from the measurement instead of the error avoids it.</li>
            </ul>

            <h2 id="c5-code">PID in code and tuning</h2>
<pre class="doc-code">double error = target - measured;
double dt = timer.seconds();          // time since the last loop
timer.reset();

integral += error * dt;
integral = Math.max(-maxIntegral, Math.min(maxIntegral, integral)); // anti-windup clamp

double derivative = (error - lastError) / dt;
lastError = error;

double output = kP * error + kI * integral + kD * derivative;
motor.setPower(Math.max(-1.0, Math.min(1.0, output)));</pre>
            <p>This is the order gm0 recommends:</p>
            <ol>
                <li>Set kI and kD to zero.</li>
                <li>Raise kP until the mechanism oscillates around the target.</li>
                <li>Raise kD until the overshoot stops.</li>
                <li>Only if an error remains, raise kI until it disappears.</li>
            </ol>
            <p>Most mechanisms need only one of I or D. Low-friction systems usually need D; high-friction systems usually need I.</p>

            ${sourcesBlock(['gm0Loops', 'wpilibFly', 'ctrlPid'])}
        `
    },
    'feedforward': {
        title: '06. Feedforward: kS, kV, kA and kG',
        toc: [
            { id: 'c6-model', label: 'The motor model' },
            { id: 'c6-ks', label: 'kS: the friction toll' },
            { id: 'c6-kv', label: 'kV: power per unit of speed' },
            { id: 'c6-why-ks', label: 'Why kS matters' },
            { id: 'c6-ka-kg', label: 'kA and kG' },
            { id: 'sources', label: 'Sources' }
        ],
        html: () => `
            ${chapterTag('06', 'feedforward')}
            <h1 class="text-3xl sm:text-4xl font-bold text-graphite dark:text-white">Feedforward: kS, kV, kA and kG</h1>
            ${psvCredit()}

            <h2 id="c6-model">The motor model</h2>
            <p>Feedforward is a formula that predicts the power a mechanism needs, using a few numbers you measure once. For an FTC motor it looks like this:</p>
            <div class="formula-panel">power = kS · sign(v) + kV · v + kA · a &nbsp;&nbsp;(+ kG for lifts and arms)</div>
            <p>Here v is the target speed and a is the target acceleration. This is the same "voltage balance" model that WPILib uses for DC motors, written in <code>setPower</code> units instead of volts.</p>
            <p>Why does it work? A DC motor is also a generator. The faster it spins, the more voltage it pushes back against the battery, so holding a higher speed takes proportionally more power. That is why speed is almost a straight line of power, and why plain joystick driving works without any control loop.</p>
            ${docFigure('psv-step-test.png', 'A step test on a simulated flywheel: 9 power levels and a least-squares line. One fitted line gives both numbers: kS where it meets the power axis, and kV from its slope.')}

            <h2 id="c6-ks">kS: the friction toll</h2>
            <p>kS is the power that friction eats before anything happens. Below kS the wheel doesn't move at all. Once it spins, friction takes about the same bite at every speed, so kS is a constant added in the direction you want to go: <code>Math.signum(target) * kS</code>.</p>
            <p>Pushing until the wheel just starts to move measures static friction, which is a bit bigger than the friction while spinning. Fitting a line through several speeds, as in the chart, gives the better kS (CTRE tuning guide).</p>

            <h2 id="c6-kv">kV: power per unit of speed</h2>
            <p>kV is how much extra power each additional tick per second costs. Above the friction toll, double the speed means double the power. Its units are power per (tick/s), so it is a small number such as 0.0003.</p>
            <p>A quick sanity check: kV is roughly (1 − kS) divided by the speed your mechanism reaches at full power.</p>

            <h2 id="c6-why-ks">Why kS matters</h2>
            <p>The motor doesn't care which term the power came from: 0.65 from kS + kV is the same 0.65 as from kV alone. What kS changes is whether the prediction is right at every speed.</p>
            <p>Say you skip kS and pick kV so that 2000 ticks/s is exactly right: kV = 0.65 / 2000 = 0.000325. That line goes through zero, so it has the wrong slope:</p>
            <table>
                <tr><th>Target</th><th>Power predicted without kS</th><th>Power the wheel needs</th><th>Where the wheel settles</th></tr>
                <tr><td>1000 ticks/s</td><td>0.325</td><td>0.35</td><td>917 ticks/s (8% slow)</td></tr>
                <tr><td>2000 ticks/s</td><td>0.65</td><td>0.65</td><td>2000 ticks/s</td></tr>
                <tr><td>2800 ticks/s</td><td>0.91</td><td>0.89</td><td>2867 ticks/s (2% fast)</td></tr>
            </table>
            <p>A shooter that uses more than one speed (close and far shots) is right at only one of them, and P has to fight the rest. With kS, the prediction is right everywhere and P only handles surprises.</p>

            <h2 id="c6-ka-kg">kA and kG</h2>
            <p><b>kA</b> adds power while the target speed is changing, to speed up the mass. A flywheel that sits at one speed doesn't need it (WPILib). It matters for drivetrains following paths, which is why Road Runner tunes kS, kV and kA, and for lifts moving along a motion profile.</p>
            <p><b>kG</b> fights gravity, which pulls on lifts and arms all the time:</p>
            <ul>
                <li><b>Vertical lift:</b> add a constant kG, the power that holds the lift still.</li>
                <li><b>Arm:</b> add kG × cos(angle). Gravity pulls hardest on the motor when the arm is horizontal and not at all when it points straight up.</li>
            </ul>
            <p>To find kG, set all PID gains to zero and raise kG until the mechanism holds still at any position. If it falls, raise kG; if it creeps up, lower it (gm0).</p>
            <div class="doc-note"><b>The weakness of feedforward:</b> it is blind. If the battery sags, a ball hits the wheel or a belt gets tighter, the prediction is wrong and nothing notices. That is why the next chapter adds a feedback term on top.</div>

            ${sourcesBlock(['wpilibFFIntro', 'ctreTuning', 'roadRunner', 'gm0Loops'])}
        `
    },
    'psv-controller': {
        title: '07. The PSV controller and voltage compensation',
        toc: [
            { id: 'c7-law', label: 'P + kS + kV' },
            { id: 'c7-shot', label: 'A shot, step by step' },
            { id: 'c7-noid', label: 'Why no I and no D' },
            { id: 'c7-volt', label: 'Voltage compensation' },
            { id: 'sources', label: 'Sources' }
        ],
        html: () => `
            ${chapterTag('07', 'PSV')}
            <h1 class="text-3xl sm:text-4xl font-bold text-graphite dark:text-white">The PSV controller and voltage compensation</h1>
            ${psvCredit()}

            <h2 id="c7-law">P + kS + kV</h2>
            <p>The PSV controller is feedforward (kS and kV) plus a single feedback term (P). Feedforward supplies the power the wheel needs; P only corrects what is left over. That's three numbers in total, and you can measure two of them directly.</p>
            <div class="formula-panel">power = kS · sign(target) + kV · target + kP · (target − measured)</div>
            <p>The result is then multiplied by 12 ÷ battery voltage (below) and sent to <code>setPower()</code>.</p>
            <div class="doc-note">In this site's simulator, PSV is kI = 0 and kD = 0 in the gains block. Speed there is in RPM, so kV and kP are on a different scale than in the code below (conversion in chapter 14).</div>

            <h2 id="c7-shot">A shot, step by step</h2>
            <p>One flywheel with kS = 0.05, kV = 0.0003, kP = 0.002 and a target of 2000 ticks/s:</p>
            <table>
                <tr><th>Moment</th><th>Speed (ticks/s)</th><th>kS</th><th>kV × target</th><th>kP × error</th><th>Sum</th><th>Motor gets</th></tr>
                <tr><td>Button pressed</td><td>0</td><td>0.05</td><td>0.60</td><td>4.00</td><td>4.65</td><td>1.00 (clipped)</td></tr>
                <tr><td>Spinning up</td><td>1500</td><td>0.05</td><td>0.60</td><td>1.00</td><td>1.65</td><td>1.00 (clipped)</td></tr>
                <tr><td>Almost there</td><td>1900</td><td>0.05</td><td>0.60</td><td>0.20</td><td>0.85</td><td>0.85</td></tr>
                <tr><td>At target</td><td>2000</td><td>0.05</td><td>0.60</td><td>0.00</td><td>0.65</td><td>0.65</td></tr>
                <tr><td>Ball just fired</td><td>1750</td><td>0.05</td><td>0.60</td><td>0.50</td><td>1.15</td><td>1.00 (clipped)</td></tr>
                <tr><td>Small dip</td><td>1990</td><td>0.05</td><td>0.60</td><td>0.02</td><td>0.67</td><td>0.67</td></tr>
            </table>
            <p>Three things happen in that table:</p>
            <ul>
                <li>Far from the target, the sum is above 1, so the motor runs flat out. That is exactly what a bang-bang controller does, and you get it for free.</li>
                <li>Near the target, P fades out smoothly. The wheel arrives without overshooting and without on/off chatter.</li>
                <li>At the target, feedforward alone holds the speed. P sits at zero and only wakes up when something changes, like a ball or a dip in the battery.</li>
            </ul>
            ${docFigure('psv-vs-ff-p.png', 'Simulated flywheel (spin-up time constant 0.6 s, 50 Hz loop, 20 ms sensor delay), one shot at 2.5 s. Feedforward alone spins up slowly and P alone stalls below the target. PSV gets both: full power while far away, and a precise hold once it arrives.')}

            <h2 id="c7-noid">Why no I and no D?</h2>
            <ul>
                <li><b>No I:</b> I exists to remove a leftover error. kS and kV already remove it, instantly and without windup.</li>
                <li><b>No D:</b> D brakes a mechanism that moves toward a changing target. A flywheel holds one constant speed, so D has nothing useful to do (WPILib), and it would amplify the noise in the velocity reading.</li>
                <li><b>Velocity is forgiving:</b> a speed controller rarely overshoots unless the loop is slow, because there is no momentum carrying a position past its target. That's why P alone is enough on top of good feedforward.</li>
            </ul>
            <p>Two flywheel rules:</p>
            <ul>
                <li><b>Clamp the output to 0–1.</b> Don't let the controller drive a spinning flywheel backwards to slow it down. That only stresses the gearbox and pulls a big current spike; friction slows the wheel well enough.</li>
                <li><b>Use FLOAT, not BRAKE.</b> <code>shooter.setZeroPowerBehavior(DcMotor.ZeroPowerBehavior.FLOAT)</code> lets the wheel coast whenever the output is zero.</li>
            </ul>

            <h2 id="c7-volt">Voltage compensation</h2>
            <p><code>setPower()</code> is a fraction of the battery's voltage right now, not of a fixed 12 V. The same power spins the wheel faster on a fresh battery and slower on a tired one. Voltage compensation fixes this with one multiplication:</p>
            <div class="formula-panel">power sent = power calculated × 12 / V<sub>battery</sub></div>
            <p>With a battery at 12 V nothing changes. At 11 V, a calculated 0.65 becomes 0.71, so the motor still gets about 7.8 V, the same as 0.65 of a 12 V battery. At 13 V it becomes 0.60. You tune kS, kV and kP once, "as if" the battery were exactly 12 V, and they stay correct at any charge level.</p>
            ${docFigure('psv-voltage.png', 'Calculated from the flywheel model, battery 11.0–13.6 V. P already removes part of the voltage error, but not all of it. Compensation removes the rest, and it also keeps spin-up and recovery equally fast on every battery.')}
            <p>Where the battery voltage changes:</p>
            <ul>
                <li><b>Charge level:</b> a freshly charged battery reads above its 12 V label, and the reading drops over a match and from match to match.</li>
                <li><b>Load:</b> voltage dips while motors pull a lot of current. Spinning up a flywheel while driving is exactly that moment.</li>
                <li><b>Battery health:</b> an old battery sags more under the same load.</li>
            </ul>
            <p><b>Its one limit: it can't create voltage.</b> Compensation can only ask for more of what the battery has. If your controller already needs 0.95 at 12 V, then on a 10.5 V battery it asks for 0.95 × 12 ÷ 10.5 = 1.09, the hub clips it to 1.0, and the wheel runs slow. Choose shooter speeds that need clearly less than full power, so there is headroom when the battery is low.</p>
<pre class="doc-code">VoltageSensor battery = hardwareMap.voltageSensor.iterator().next();
double voltage = battery.getVoltage();   // volts, e.g. 12.8</pre>
            <p>Every hardware read costs loop time, and the battery changes much more slowly than your loop. Reading the voltage a few times per second (every 100–250 ms) is plenty, as in the next chapter's code.</p>

            ${sourcesBlock(['wpilibFly', 'ftcVoltage', 'gm0Loops'])}
        `
    },
    'psv-code': {
        title: '08. PSV code for the FTC SDK',
        toc: [
            { id: 'c8-class', label: 'PSVController.java' },
            { id: 'c8-opmode', label: 'FlywheelPSV.java' },
            { id: 'c8-check', label: 'Setup checklist' },
            { id: 'sources', label: 'Sources' }
        ],
        html: () => `
            ${chapterTag('08', 'code')}
            <h1 class="text-3xl sm:text-4xl font-bold text-graphite dark:text-white">PSV code for the FTC SDK</h1>
            ${psvCredit()}
            <p>You need two files: a small <code>PSVController</code> class, and an OpMode that reads the encoder and the battery, runs the controller every loop and shows everything in telemetry. Both use only standard FTC SDK classes, with no extra libraries.</p>

            <h2 id="c8-class">PSVController.java</h2>
            ${docCode('psv-code', 0)}
            <p>Three details matter more than they look:</p>
            <ul>
                <li><b>Target 0 returns 0.</b> Without this line, turning the shooter off still runs kP × (0 − speed). With kP = 0.0002 and the wheel at 2000 ticks/s, that is −0.4: reverse power that brakes the wheel hard against its own gearbox.</li>
                <li><b>Output limits.</b> The hub clips power to ±1 anyway, but clamping in code keeps your telemetry honest, and 0–1 stops a flywheel from ever being driven backwards.</li>
                <li><b>The voltage guard.</b> A reading of 0 V would otherwise divide by zero and send full power.</li>
            </ul>

            <h2 id="c8-opmode">FlywheelPSV.java</h2>
            ${docCode('psv-code', 1)}
            <p>Use the <code>ready</code> flag to gate your feeder or transfer: only push the next ball once the wheel is back within 2% of its target.</p>

            <h2 id="c8-check">Setup checklist</h2>
            <ul>
                <li><b>RUN_WITHOUT_ENCODER.</b> The name is misleading: the encoder still counts and <code>getVelocity()</code> still works. It only switches off the hub's built-in velocity loop, so it can't fight yours (gm0).</li>
                <li><b>Direction check.</b> Positive power must give a positive <code>getVelocity()</code>. If not, reverse the motor; otherwise the feedback pushes the wrong way and the wheel runs away to full power.</li>
                <li><b>FLOAT</b> zero-power behavior, so the wheel coasts.</li>
                <li><b>Bulk reads</b> on, so reading the encoder every loop is cheap (gm0).</li>
                <li><b>Two motors on one wheel?</b> Read the velocity from one encoder and send the same power to both motors.</li>
            </ul>

            ${sourcesBlock(['gm0Loops', 'gm0Bulk', 'dashboard'])}
        `
    },
    'tuning-protocol': {
        title: '09. Tuning PSV step by step',
        toc: [
            { id: 'c9-prep', label: 'Before you start' },
            { id: 'c9-step1', label: 'Step 1. kS and kV' },
            { id: 'c9-step2', label: 'Step 2. kP' },
            { id: 'c9-step3', label: 'Step 3. Check it like a match' },
            { id: 'c9-fix', label: 'Symptom → fix' },
            { id: 'sources', label: 'Sources' }
        ],
        html: () => `
            ${chapterTag('09', 'tuning')}
            <h1 class="text-3xl sm:text-4xl font-bold text-graphite dark:text-white">Tuning PSV step by step</h1>
            ${psvCredit()}
            <p>Tune in this order: kS and kV first, from one step test, then kP. Feedforward first is the order WPILib and CTRE both recommend: with a good feedforward, kP is easy.</p>

            <h2 id="c9-prep">Before you start</h2>
            <ul>
                <li>Take the balls out and make sure the wheel can spin freely and safely.</li>
                <li>Graph your telemetry if you can. FTC Dashboard and Panels both plot values live, which is much easier than reading numbers.</li>
                <li>Use one speed unit everywhere: ticks per second, straight from <code>getVelocity()</code>.</li>
            </ul>

            <h2 id="c9-step1">Step 1. Find kS and kV with a step test</h2>
            <p>This OpMode holds one power at a time. It multiplies the power by 12 ÷ battery voltage, so the numbers you measure are already "at 12 V".</p>
            ${docCode('tuning-protocol', 0)}
            <ol>
                <li>Start at 0.2. Wait about 3 seconds until the speed stops changing, then write down the power and the speed.</li>
                <li>Press D-pad up and repeat for 0.3, 0.4 and so on up to 0.9. Cover every speed you plan to shoot at.</li>
                <li>Put the pairs in a spreadsheet with speed in one column and power in the other. Then <code>=SLOPE(power, speed)</code> gives kV and <code>=INTERCEPT(power, speed)</code> gives kS. That is the line from the chart in chapter 06; Road Runner finds its kV and kStatic the same way.</li>
                <li>Check kS: at power = kS the wheel should barely creep or not turn at all.</li>
                <li>Check kV: run the PSV OpMode with kP = 0. The wheel should land within a few percent of the target.</li>
            </ol>
            <p>No spreadsheet? Two points are enough for a first guess: kV = (power₂ − power₁) ÷ (speed₂ − speed₁), then kS = power₁ − kV × speed₁.</p>

            <h2 id="c9-step2">Step 2. Raise kP</h2>
            <ol>
                <li>Start with kP equal to kV, for example 0.0003.</li>
                <li>Spin up, then fire a ball and watch how fast the speed comes back. No balls handy? Drop the target by 10% for a moment and raise it back. Never touch a spinning wheel.</li>
                <li>Double kP and repeat.</li>
                <li>Stop when recovery stops getting faster, or when the speed starts to wobble at the target. Go back one step.</li>
            </ol>
            <p>In the simulation, recovery went from 0.66 s at kP = 0.0003 to 0.14 s at kP = 0.0024, then stopped improving: the motor was already at full power. How high kP can go depends on how fast your loop runs; a slower loop or a laggy sensor forces a lower kP (CTRE).</p>
            ${docFigure('psv-kp-tuning.png', 'Simulated flywheel: kS 0.05, kV 0.0003, 50 Hz loop, one 250 ticks/s shot. Past the point where the motor saturates during recovery, a bigger kP can\'t bring the wheel back any faster. It only adds wobble.')}

            <h2 id="c9-step3">Step 3. Check it like a match</h2>
            <ul>
                <li>Test every target you use. Each should hold within 1–2%.</li>
                <li>Fire a full burst of balls and watch the <code>ready</code> flag between shots.</li>
                <li>Repeat on a tired battery. With voltage compensation the speeds should not change.</li>
            </ul>

            <h2 id="c9-fix">Symptom → fix</h2>
            <table>
                <tr><th>What you see</th><th>Likely cause</th><th>Fix</th></tr>
                <tr><td>Too slow at every speed, by about the same number of ticks/s</td><td>kS too low</td><td>Raise kS</td></tr>
                <tr><td>Close at low speeds, too slow at high speeds</td><td>kV too low</td><td>Raise kV</td></tr>
                <tr><td>Too fast (the same patterns, reversed)</td><td>kS or kV too high</td><td>Lower the matching gain</td></tr>
                <tr><td>Slow to recover after a shot</td><td>kP too low</td><td>Raise kP</td></tr>
                <tr><td>Speed wobbles, power jumps around at the target</td><td>kP too high, or a slow loop</td><td>Lower kP; speed up your loop</td></tr>
                <tr><td>Full power no matter what the target is</td><td>Encoder reversed or unplugged</td><td>Check direction and the encoder cable</td></tr>
                <tr><td>Different speed on every battery</td><td>No voltage compensation</td><td>Add it (chapter 07)</td></tr>
                <tr><td>Fine in testing, slow during matches</td><td>Not enough headroom when the battery sags</td><td>Lower the target or gear the wheel for more speed</td></tr>
            </table>
            <p>Find kS and kV with kP = 0. With P switched on, these errors shrink and become harder to see, but they don't disappear.</p>

            ${sourcesBlock(['wpilibFly', 'ctreTuning', 'roadRunner', 'dashboard', 'panels'])}
        `
    },
    'flywheel-energy': {
        title: '10. Flywheel energy and speed drop',
        toc: [
            { id: 'c6-energy', label: 'Stored energy' },
            { id: 'c6-drop', label: 'Speed drop per shot' },
            { id: 'c6-design', label: 'How to reduce the drop' },
            { id: 'sources', label: 'Sources' }
        ],
        html: () => `
            ${chapterTag('10', 'flywheel')}
            <h1 class="text-3xl sm:text-4xl font-bold text-graphite dark:text-white">Flywheel energy and speed drop</h1>

            <h2 id="c6-energy">Stored energy</h2>
            <p>During a shot the motor barely has time to help: the ball is accelerated in a fraction of a second by the energy stored in the spinning wheel.</p>
            <div class="formula-panel">
                E = ½ · J · ω²,&nbsp;&nbsp; J<sub>disc</sub> = ½ · m · r²<br>
                E<sub>ball</sub> = ½ · m · v₀² + ½ · I · ω<sub>ball</sub>²,&nbsp;&nbsp; I ≈ ⅔ · m · r² (thin shell)
            </div>
            <p>Example: a 96 mm wheel of 240 g at 3300 RPM. J ≈ 2.8·10⁻⁴ kg·m², ω ≈ 346 rad/s, about 16 J stored. A ball at 6 m/s with spin takes away about 0.75 J, plus slip and deformation losses.</p>

            <h2 id="c6-drop">Speed drop per shot</h2>
            <div class="formula-panel">ω<sub>after</sub> = √(ω² − 2·E<sub>loss</sub> / J)</div>
            <p>The simulator takes the losses as 2.15 × the ball's energy and adds the motor rotor to the wheel's J. For the example above that is a drop of roughly 130–170 RPM, a few centimetres of range at two metres. If the second ball leaves before the RPM recovers, it falls shorter. Hence the main rule for bursts: the interval between balls must be at least the recovery time.</p>

            <h2 id="c6-design">How to reduce the drop</h2>
            <ul>
                <li>Add mass at the wheel's rim: J grows with the square of the radius, so weight at the edge works better than at the centre.</li>
                <li>Use compound wheels or a separate flywheel on the same shaft as the shooter wheel.</li>
                <li>Don't overdo it: a heavy wheel takes longer to spin up at the start of the match and after a burst.</li>
                <li>Raise kP so the motor brings the RPM back faster, but watch for oscillation.</li>
            </ul>

            ${sourcesBlock(['mbhs', 'firstLaunchers', 'firstwiki', 'wpilibFly'])}
        `
    },
    'position-other': {
        title: '11. Position control and other controllers',
        toc: [
            { id: 'c11-pos', label: 'Lifts, arms and turrets' },
            { id: 'c11-profile', label: 'Motion profiles' },
            { id: 'c11-other', label: 'Other controllers' },
            { id: 'c11-bang', label: 'Bang-bang on top of PSV?' },
            { id: 'sources', label: 'Sources' }
        ],
        html: () => `
            ${chapterTag('11', 'position')}
            <h1 class="text-3xl sm:text-4xl font-bold text-graphite dark:text-white">Position control and other controllers</h1>
            ${psvCredit()}

            <h2 id="c11-pos">Lifts, arms and turrets</h2>
            <p>Holding a position is a different job from holding a speed. At the target the motor needs no power except against gravity, but momentum wants to carry the mechanism past it. So position loops lean on P and D, add kG for gravity, and usually skip kV.</p>
            <table>
                <tr><th></th><th>Flywheel (speed)</th><th>Lift, arm or turret (position)</th></tr>
                <tr><td>Target</td><td>Speed in ticks/s</td><td>Position in ticks</td></tr>
                <tr><td>Feedforward</td><td>kS + kV × target speed</td><td>kG for gravity (constant for a lift, kG × cos(angle) for an arm)</td></tr>
                <tr><td>Feedback</td><td>P</td><td>P + D</td></tr>
                <tr><td>Risk of overshoot</td><td>Low</td><td>High: momentum carries it past</td></tr>
                <tr><td>I term</td><td>Not needed</td><td>Only if friction makes it stop short</td></tr>
            </table>
<pre class="doc-code">double error = targetTicks - lift.getCurrentPosition();
double derivative = (error - lastError) / dt;
lastError = error;

double output = kP * error + kD * derivative + kG;     // lift: constant kG
// arm:   ... + kG * Math.cos(Math.toRadians(angleFromHorizontal));

double power = output * 12.0 / voltage;                 // same voltage compensation
lift.setPower(Math.max(-1.0, Math.min(1.0, power)));</pre>
            <p>For an arm, measure the angle from horizontal: cos is 1 when the arm sticks straight out (gravity pulls hardest) and 0 when it points straight up. To turn ticks into degrees, divide by ticks per degree: (encoder ticks per revolution × gear ratio) ÷ 360.</p>
            <p>Tuning order for position:</p>
            <ol>
                <li>kG first. With every gain at zero, raise kG until the mechanism holds still wherever you leave it (gm0).</li>
                <li>Then P, until it reaches the target quickly with a little overshoot.</li>
                <li>Then D, until the overshoot is gone.</li>
                <li>I only if it still stops short of the target, and always with a clamp on the sum.</li>
            </ol>

            <h2 id="c11-profile">Motion profiles for big moves</h2>
            <p>Jumping the target from 0 to 3000 ticks in one loop makes P saturate and D kick. A motion profile moves the target smoothly instead: speed up, cruise, slow down. P and D then only chase small errors, and kV and kA feedforward can follow the profile's speed and acceleration. gm0 recommends trapezoidal profiles for most FTC mechanisms, and CTRL ALT FTC has a chapter on building one.</p>

            <h2 id="c11-other">Other controllers you'll hear about</h2>
            <p>Most alternatives either do less than PSV or add complexity an FTC shooter rarely needs. Here is what each one does, so you can recognise it in other teams' code.</p>
            <table>
                <tr><th>Controller</th><th>How it works</th><th>Strength</th><th>Weakness</th></tr>
                <tr><td>Bang-bang</td><td>Full power below the target, zero above it</td><td>No gains to tune; fastest possible recovery</td><td>Never settles: loop delay makes it swing around the target. Hard on gearboxes and current (WPILib)</td></tr>
                <tr><td>Bang-bang + feedforward</td><td>Bang-bang on top of most of the feedforward (WPILib), or full power until close and then FF + P (Purdue SIGBots)</td><td>Recovers fast and swings less than plain bang-bang</td><td>Still chatters near the target; one more threshold to tune</td></tr>
                <tr><td>Take-Back-Half</td><td>Adds up the error like I; each time the speed crosses the target, the output is set halfway back to its value at the last crossing</td><td>One gain; finds the holding power by itself</td><td>Slow to settle without a good starting guess; slow after shots (VEX Forum)</td></tr>
                <tr><td>Built-in <code>setVelocity()</code></td><td>The hub's own PIDF, in RUN_USING_ENCODER mode</td><td>Nothing to write; F = 32767 ÷ max velocity is a solid start (REV)</td><td>Runs at 20 Hz (gm0); no kS; F only matches the battery you measured it on</td></tr>
                <tr><td>SquID</td><td>P applied to the square root of the error</td><td>Brakes like a driver: gentle far away, firm near the target</td><td>A position-control trick (driving to a point, turning to a heading), not for flywheels</td></tr>
                <tr><td>LQR, state-space, Kalman filters</td><td>Model-based control and filtering</td><td>Mathematically optimal for a good model</td><td>Needs an accurate model and good sensors; rarely beats a tuned PSV on an FTC flywheel</td></tr>
            </table>
            <p>Path followers such as Road Runner, Pedro Pathing and Pure Pursuit aren't separate controllers. They plan where the robot should be next, then use feedforward and feedback like the ones in this section to get there.</p>

            <h2 id="c11-bang">Do you need to fuse bang-bang with PSV?</h2>
            <p>Many teams now combine kS, kV and kP with a bang-bang stage. Look back at the table in chapter 07: when the error is large, PSV's sum is already above 1, so the motor is already at full power. A well-tuned PSV is bang-bang while it's far from the target, and a smooth controller once it gets close.</p>
            ${docFigure('psv-hybrid.png', 'The flywheel model from chapter 07, 50 Hz loop, 20 ms sensor delay; hybrid = bang-bang on top of 90% of the feedforward, as in WPILib\'s example. The hybrid came back a few hundredths of a second sooner, but its speed never settles: it rides above the target and keeps swinging, so each ball leaves at a slightly different speed.')}
            <p>A heavier flywheel or a faster loop shrinks the swing, which is why bang-bang does work for some teams. For most shooters, a properly tuned PSV is all you need.</p>

            ${sourcesBlock(['gm0Loops', 'ctrlFtc', 'wpilibBang', 'sigbots', 'vexTbh', 'revPidf', 'squid'])}
        `
    },
    'voltage-lut': {
        title: '12. Voltage, aiming tables and shooting on the move',
        toc: [
            { id: 'c7-volt', label: 'Battery and compensation' },
            { id: 'c7-lut', label: 'Aiming table (LUT)' },
            { id: 'c7-sotm', label: 'Shooting on the move' },
            { id: 'sources', label: 'Sources' }
        ],
        html: () => `
            ${chapterTag('12', 'aiming')}
            <h1 class="text-3xl sm:text-4xl font-bold text-graphite dark:text-white">Voltage, aiming tables and shooting on the move</h1>

            <h2 id="c7-volt">Battery and compensation</h2>
            <p>A fresh battery gives more than 13 V; the voltage falls over a match and sags further under drivetrain load. Multiplying the power by 12/V<sub>battery</sub> removes this effect as long as the battery has headroom. Chapter 07 covers it in detail, with code and a chart.</p>

            <h2 id="c7-lut">Aiming table (LUT)</h2>
            <p>Even with a good model, a table measured on the real robot is more reliable on the field: for several distances you record the RPM and hood angle at which the ball scores consistently. Values between the points are interpolated linearly, as in <code>BallisticsLUT.java</code>.</p>
            <ol>
                <li>Pick 5–7 distances you will actually shoot from.</li>
                <li>For each, find the RPM and hood angle in the simulator, then refine them on the field.</li>
                <li>Also record the time of flight; you will need it for shooting on the move.</li>
                <li>During a match, take the distance from odometry or AprilTags.</li>
            </ol>

            <h2 id="c7-sotm">Shooting on the move</h2>
            <p>The robot's velocity adds to the ball's (the 3D simulator models this too). To hit while moving, aim at a virtual point:</p>
            <div class="formula-panel">
                P<sub>virtual</sub> = P<sub>target</sub> − v<sub>robot</sub> · t<sub>flight</sub>
            </div>
            <p>The time of flight itself depends on the distance, so the calculation is repeated 2–3 times: distance to the virtual point, time of flight from the LUT, a new virtual point. You can try it on the 3D field: click the field, drive with WASD and shoot on the move.</p>

            ${sourcesBlock(['wpilibFF', 'matchSim', 'gm0'])}
        `
    },
    'diagnostics': {
        title: '13. Troubleshooting the shooter',
        toc: [
            { id: 'c8-table', label: 'Symptoms and causes' },
            { id: 'c8-order', label: 'Where to look first' },
            { id: 'sources', label: 'Sources' }
        ],
        html: () => `
            ${chapterTag('13', 'troubleshooting')}
            <h1 class="text-3xl sm:text-4xl font-bold text-graphite dark:text-white">Troubleshooting the shooter</h1>

            <h2 id="c8-table">Symptoms and causes</h2>
            <table>
                <tr><th>Symptom</th><th>Likely cause</th><th>What to do</th></tr>
                <tr><td>Every ball lands short of the target</td><td>Too little RPM, or η too high in the model</td><td>Re-measure η on the field; raise the RPM in the LUT</td></tr>
                <tr><td>Large spread in range</td><td>Too little compression, the ball slips; worn balls</td><td>Add 1–2 mm of compression; check the balls</td></tr>
                <tr><td>The second and third balls of a burst fall short</td><td>RPM drop, interval too short</td><td>Raise kP or the flywheel mass; lengthen the interval</td></tr>
                <tr><td>RPM oscillates around the target</td><td>kP or kI too high</td><td>Lower kP, set kI to zero, add a little kD</td></tr>
                <tr><td>RPM stays below the target</td><td>kV too low, no kS</td><td>Re-measure kV from several points</td></tr>
                <tr><td>Results change toward the end of a match</td><td>No voltage compensation</td><td>Turn on 12/V, smooth the sensor</td></tr>
                <tr><td>The ball enters the CELL and bounces out</td><td>Entry too flat or too fast at the wall</td><td>Raise the hood angle and lower the RPM; compare spin modes</td></tr>
                <tr><td>Balls drift sideways</td><td>Uneven compression across the width, hood skewed</td><td>Check that the hood is parallel to the wheel</td></tr>
                <tr><td>Balls get damaged</td><td>Too much compression</td><td>Reduce compression, use a softer wheel</td></tr>
            </table>

            <h2 id="c8-order">Where to look first</h2>
            <ol>
                <li>Mechanics first: compression, hood mounting, play, wheel wear.</li>
                <li>Then RPM: the FTC Dashboard graph, whether the flywheel holds the target before and after a shot.</li>
                <li>Then ballistics: does the simulator's arc match the real one at the same RPM.</li>
                <li>Finally aiming: distance from odometry, the LUT, the correction for motion.</li>
            </ol>
            <div class="doc-note">Change one thing at a time and write down the result of each series of shots. Without notes, in a week nobody remembers what helped.</div>

            ${sourcesBlock(['firstwiki', 'firstLaunchers', 'wpilibFly', 'dashboard'])}
        `
    },
    'motor-faq': {
        title: '14. Common mistakes and motor-control FAQ',
        toc: [
            { id: 'c14-mistakes', label: 'Common mistakes' },
            { id: 'c14-faq', label: 'FAQ' },
            { id: 'sources', label: 'Sources' }
        ],
        html: () => `
            ${chapterTag('14', 'FAQ')}
            <h1 class="text-3xl sm:text-4xl font-bold text-graphite dark:text-white">Common mistakes and motor-control FAQ</h1>
            ${psvCredit()}
            <p>Most "my PID doesn't work" problems are one of these.</p>

            <h2 id="c14-mistakes">Common mistakes</h2>
            <ul>
                <li><b>Two controllers fighting.</b> If the motor is still in RUN_USING_ENCODER, the hub runs its own velocity loop underneath yours. Use RUN_WITHOUT_ENCODER.</li>
                <li><b>A reversed encoder.</b> If positive power reads as negative speed, feedback pushes the wrong way and the motor goes to full power. gm0 lists this exact symptom.</li>
                <li><b>Mixed units.</b> Gains tuned in RPM don't work with ticks/s. <code>Math.cos()</code> expects radians, not degrees.</li>
                <li><b>A slow loop.</b> Every extra hardware read adds delay, and delay limits how high kP can go. Turn on bulk reads, don't read the voltage sensor every loop, and show your loop time in telemetry.</li>
                <li><b>Braking or reversing a flywheel.</b> Use FLOAT, clamp the output to 0–1, and return 0 when the target is 0.</li>
                <li><b>Copying someone else's gains.</b> Gains depend on your motor, gearing, wheel and friction. Even your own gains change after you rebuild the mechanism.</li>
                <li><b>Fixing everything with kP.</b> If the wheel settles at the wrong speed, the feedforward is wrong. A bigger kP only hides it.</li>
                <li><b>An integral without a clamp.</b> If you use I anywhere, clamp the sum and reset it when the target changes.</li>
            </ul>

            <h2 id="c14-faq">FAQ</h2>
            <p><b>Do I need I or D on a flywheel?</b> No. kS and kV remove the leftover error that I would fix, and D has nothing to do at a constant speed (chapter 07).</p>
            <p><b>Is PSV the same as PIDF?</b> Close: it is PIDF with I = D = 0, where F is split into kS and kV. In FTC, "PIDF" often means the hub's built-in controller, whose single F term has no kS.</p>
            <p><b>Can I use RPM instead of ticks per second?</b> Yes, if you use it everywhere. When you switch from ticks/s to RPM, multiply kV and kP by ticksPerRev ÷ 60 (for a 28-tick motor, × 0.467).</p>
            <p><b>Two motors on one flywheel?</b> Read one encoder and send the same power to both motors. Check that they spin the same way before you connect the belt or gears.</p>
            <p><b>My velocity reading is noisy. What can I do?</b> First make the loop faster, then lower kP a little. You can also smooth the reading with a simple low-pass filter, <code>filtered = a * filtered + (1 - a) * measured</code>, with a around 0.5–0.8 (CTRL ALT FTC). Filtering adds delay, so use as little as works.</p>
            <p><b>Does the battery still matter with voltage compensation?</b> Yes, for headroom: compensation can't go past full power (chapter 07). Bring charged batteries to every match.</p>
            <p><b>What about RUN_TO_POSITION for lifts?</b> It works: a position P term sets a target speed for the hub's velocity PIDF (REV). For lifts and arms fighting gravity, your own PD + kG loop (chapter 11) gives you more control.</p>

            ${sourcesBlock(['gm0Loops', 'gm0Bulk', 'ctrlPid', 'revPidf', 'ftcVoltage'])}
        `
    }
};
