// Content follows the updated paper (Tables 1–2, Sections 4–5, Appendix F) and the supplied demo recordings.
// Real-robot video facts (alarm times, CUSUM peaks, cover windows, per-arm accel) come from the
// vla-interp real_bot outputs: fd_alarm_videos{,_per_arm}/*/index.csv, biarm_fd_1125/chunks.csv.
import { SITE } from './site.js';
export const FM_PAPER = {
    title: 'The Geometric Nature of Flow Matching Uncertainty',
    citationTitle: 'The Geometry of Flow-Matching Uncertainty: A Cost-free Uncertainty Proxy and Its Application in Flow-based VLA Failure Detection',
    url: `${SITE.origin}/fm-geometry/`,
    arxivId: '2607.27933',
    datePublished: '2026-07-30',
    abstractUrl: 'https://arxiv.org/abs/2607.27933',
    description: 'Estimate flow matching uncertainty from a single denoising trajectory. Denoising acceleration enables online VLA failure detection without extra model calls.',
    subtitle: 'A Cost-free Uncertainty Proxy and Application in Flow-based VLA Failure Detection',
    paper: 'https://arxiv.org/pdf/2607.27933',
    code: 'https://github.com/rrrrrrzy/fm-geometry',
    authors: [
        { name: 'Ziyang Rao', affiliations: '1,4', href: '/' },
        { name: 'Yiren Zhao', affiliations: '1,4' },
        { name: 'Ben Fei', affiliations: '3' },
        { name: 'Yandong Guo', affiliations: '4' },
        { name: 'Weiyu Guo', affiliations: '3,4', corresponding: true },
        { name: 'Hui Xiong', affiliations: '1,2', corresponding: true },
    ],
    affiliations: ['HKUST (Guangzhou)', 'HKUST', 'CUHK', 'AI² Robotics'],
    contributions: [
        { title: 'Uncertainty has a geometry.', text: 'A certain flow contracts toward a single target. Multimodality and out-of-distribution inputs deform this ideal field and change the denoising path.' },
        { title: 'One path is already enough.', text: 'Denoising acceleration reads velocity variation from the trajectory the policy already computes. No extra model calls, resampling, or proxy training.' },
        { title: 'Turn hesitation into a signal.', text: 'With a calibrated CUSUM monitor, accel flags failing rollouts well before termination and ranks first in average TPR across nine settings.' },
        { title: 'Know where, not only whether.', text: 'Split by action block, the same read points to the arm whose evidence was lost, localizing uncertainty on a real bimanual robot at no extra cost.' },
    ],
    faithfulness: {
        zeroBaseline: 'For an ideal certain field, the target is fixed and denoising velocity is constant. Every prefix has exactly zero accel, including under Euler discretization.',
        monotonicity: 'For a fixed covariance shape Σ₀ with Σ = σ²Σ₀, the expected prefix score grows with posterior variance to leading order, with κ(τ) > 0. Greater uncertainty therefore produces a larger expected accel.',
        scope: 'The guarantee is local and in expectation: it assumes an exact CFM field, small posterior spread with fixed covariance shape, and a prefix away from the clean-action endpoint. It is not a pointwise or universal ranking guarantee.',
        empirical: 'Across all 12 model × benchmark settings, accel positively correlates with the uncertainty measured by repeated action sampling. Best-prefix correlations range from 0.586 to 0.844, demonstrating that the free geometric signal consistently tracks posterior spread across architectures and tasks.',
    },
    // Pooled Spearman correlations, Table 1.
    correlations: [
        { model: 'π₀.₅', benchmark: 'D3IL', chunks: 712, full: .826, best: .844, prefix: '9/10' },
        { model: 'π₀.₅', benchmark: 'LIBERO', chunks: 32647, full: .541, best: .792, prefix: '5/10' },
        { model: 'π₀.₅', benchmark: 'RoboCasa', chunks: 8277, full: .381, best: .684, prefix: '3/10' },
        { model: 'SmolVLA', benchmark: 'D3IL', chunks: 576, full: .725, best: .834, prefix: '7/10' },
        { model: 'SmolVLA', benchmark: 'LIBERO', chunks: 16157, full: .523, best: .638, prefix: '6/10' },
        { model: 'SmolVLA', benchmark: 'RoboCasa', chunks: 21657, full: .639, best: .816, prefix: '4/10' },
        { model: 'GR00T-N1.7', benchmark: 'D3IL', chunks: 732, full: .622, best: .642, prefix: '3/4' },
        { model: 'GR00T-N1.7', benchmark: 'LIBERO', chunks: 23273, full: .656, best: .656, prefix: '4/4' },
        { model: 'GR00T-N1.7', benchmark: 'RoboCasa', chunks: 14613, full: .565, best: .592, prefix: '3/4' },
        { model: 'VLA-JEPA', benchmark: 'LIBERO', chunks: 26980, full: .679, best: .679, prefix: '4/4' },
        { model: 'VLA-JEPA', benchmark: 'RoboCasa', chunks: 13728, full: .547, best: .586, prefix: '3/4' },
        { model: 'Toy FM', benchmark: 'D3IL', chunks: 673, full: .680, best: .726, prefix: '8/10' },
    ],
    // Table 2 column groups. `columns` index into each detector's `cells`.
    benchmarks: [
        { id: 'libero', label: 'LIBERO-all', name: 'LIBERO-all', columns: [
            { model: 'π₀.₅', note: 'Succ. 96.3%' }, { model: 'SmolVLA', note: 'Succ. 80.6%' },
            { model: 'GR00T-N1.7', note: 'Succ. 68.1%*' }, { model: 'VLA-JEPA', note: 'Succ. 94.1%' },
        ] },
        { id: 'robocasa', label: 'RoboCasa', name: 'RoboCasa Atomic-Seen', columns: [
            { model: 'π₀.₅', note: 'Succ. 77.1%' }, { model: 'SmolVLA', note: 'Succ. 65.6%' },
            { model: 'GR00T-N1.7', note: 'Succ. 62.5%' }, { model: 'VLA-JEPA', note: 'Succ. 68.1%' },
        ] },
        { id: 'real', label: 'Real robot', name: 'Real bimanual robot', columns: [
            { model: 'π₀.₅ · bimanual', note: '54 succ / 48 fail' },
        ] },
    ],
    // Table 2: [TPR, std, median detection lead in chunks] per setting, in benchmark/column order
    // (4 LIBERO-all, 4 RoboCasa Atomic-Seen, 1 real robot, which reports no lead). `average` is over all nine.
    results: [
        { name: 'Accel', family: 'geometry', kind: 'Geometry · ours', cost: 'Free · one denoising pass', ours: true, average: .69, cells: [[.85, .02, 19], [.87, .01, 18], [.53, .02, 18], [.82, .02, 28], [.49, .02, 21], [.77, .03, 34], [.55, .03, 26], [.40, .02, 23], [.94, .06, null]] },
        { name: 'Straightness', family: 'geometry', kind: 'Geometry · ours', cost: 'Free · one denoising pass', ours: true, average: .65, cells: [[.78, .02, 18], [.87, .02, 17], [.58, .01, 18], [.64, .01, 24], [.43, .03, 17], [.83, .02, 32], [.60, .03, 26], [.42, .03, 22], [.72, .05, null]] },
        { name: 'ACE', family: 'resampling', kind: 'Resampling', cost: 'K resampled chunks per decision', average: .58, cells: [[.85, .01, 19], [.64, .02, 16], [.68, .01, 21], [.66, .02, 29], [.30, .02, 23], [.25, .02, 41], [.62, .03, 25], [.42, .04, 27], [.79, .04, null]] },
        { name: 'STAC', family: 'resampling', kind: 'Resampling', cost: 'K resampled chunks per decision', average: .57, cells: [[.90, .02, 22], [.77, .01, 19], [.62, .02, 23], [.85, .01, 26], [.06, .01, 27], [.56, .03, 35], [.54, .04, 23], [.49, .03, 19], [.38, .08, null]] },
        { name: 'Diff-DAgger', family: 'resampling', kind: 'Resampling', cost: 'K re-noised chunks per decision', average: .55, cells: [[.67, .04, 20], [.65, .01, 17], [.51, .01, 18], [.86, .01, 29], [.31, .02, 25], [.51, .03, 37], [.50, .01, 28], [.16, .02, 30], [.77, .05, null]] },
        { name: 'FIPER', family: 'training', kind: 'Training + resampling', cost: 'Fitted detector + K resamples', average: .57, cells: [[.81, .03, 19], [.59, .06, 13], [.67, .01, 21], [.73, .07, 29], [.33, .01, 21], [.25, .02, 42], [.60, .03, 26], [.42, .04, 27], [.77, .05, null]] },
        { name: 'RND-OE', family: 'training', kind: 'Training', cost: 'Fitted on successful rollouts', average: .45, cells: [[.38, .11, 18], [.31, .05, 26], [.63, .04, 18], [.53, .09, 21], [.30, .06, 18], [.44, .06, 33], [.20, .01, 28], [.39, .03, 21], [.85, .03, null]] },
        { name: 'LogpZO', family: 'training', kind: 'Training', cost: 'Fitted on successful rollouts', average: .46, cells: [[.38, .08, 20], [.31, .06, 27], [.65, .03, 17], [.46, .10, 20], [.36, .07, 20], [.48, .07, 34], [.21, .02, 30], [.42, .05, 22], [.89, .02, null]] },
        { name: 'SAFE', family: 'training', kind: 'Training', cost: 'Probe on labeled successes + failures', average: .64, cells: [[.80, .09, 19], [.65, .08, 17], [.70, .05, 23], [.82, .06, 31], [.83, .07, 18], [.75, .07, 29], [.23, .08, 26], [.59, .07, 27], [.38, .19, null]] },
    ],
    families: [
        { id: 'geometry', label: 'Geometry-based, cost-free (ours)' },
        { id: 'resampling', label: 'Resampling-based' },
        { id: 'training', label: 'Training-based' },
    ],
    tableNote: 'Lead is the median number of re-planning steps between the alarm and the end of the failing episode. Simulation budgets: K = 32 resamples per decision; fitted detectors use 32 successful rollouts (SAFE: 16 successful + 16 failed); calibration on M = 50 held-out successes. Real robot: K = 16, 5 fit successes (SAFE: 3 + 3), M = 8; its failures are induced on purpose, so its success rate is not comparable and no lead is reported. *GR00T-N1.7 is severely undertrained on LIBERO-all.',
    // Section 4.3 findings shown under Table 2; the figures are read off `results`.
    insights: [
        { eyebrow: 'Stable across settings', title: 'No collapse.', text: 'Every winning baseline degenerates somewhere: STAC drops to 0.06 on π₀.₅ × RoboCasa, where the policy executes its entire chunk before re-planning. accel and Straightness never severely collapse.' },
        { eyebrow: 'Stable across repeats', title: '±0.01–0.03.', text: 'Under deployable budgets, the free scores keep their TPR standard deviation at 0.01–0.03 in simulation. Training-based detectors vary by up to ±0.11 there, and SAFE by ±0.19 on the real robot.' },
        { eyebrow: 'Early warning', title: '17–34 chunks ahead.', text: 'The geometric scores raise alarms 17 to 34 action chunks before the failure timeout, 46% to 65% of the maximum episode length.' },
    ],
    notes: {
        realOverlay: 'Bimanual overlays: three camera views, accel per action chunk, and CUSUM / h, which raises the alarm on crossing 1. The overlay threshold is calibrated in-sample on the 19 successful rollouts recorded in the same batch as these videos (target FPR 0.1); Table 2 uses repeated held-out calibration.',
        perArm: 'Two further wrist-occlusion rollouts from the real-robot experiment. Figure 5 of the paper shows two others, in which the covered arm’s CUSUM crosses η 1.2 s and 0.2 s after the cover. Cover intervals are read from the wrist-camera stream. In the videos, red is the left arm, blue the right arm and grey both arms combined; per-arm thresholds are calibrated in-sample on the 19 successful rollouts of the same recording batch (target FPR 0.1).',
    },
    demos: {
        real: [
            { file: 'biarm-intervene-r02', robot: 'Bimanual', title: 'An intervention raises an alarm', tag: 'Failure detected', failure: true, description: 'Mid-task, an operator reaches into the workspace and moves the supplies. accel spikes, and CUSUM crosses the threshold at 12.75 s.' },
            { file: 'biarm-success-r00', robot: 'Bimanual', title: 'Both arms finish quietly', tag: 'Successful rollout', description: 'Both arms sort the supplies into the tray. Brief accel spikes are absorbed by the CUSUM slack, which peaks at 0.32 of the threshold.' },
            { file: 'real-failure', robot: 'Single arm', title: 'Failure raises an alarm', tag: 'Failure detected', failure: true, description: 'The geometric score rises and CUSUM crosses the threshold at chunk 5 of 7, with 2 chunks (4.8 s) of lead.' },
            { file: 'real-success', robot: 'Single arm', title: 'Success stays quiet', tag: 'Successful rollout', description: 'The score decays as the task progresses. CUSUM remains below the threshold throughout the rollout.' },
        ],
        simulation: [
            { file: 'simulation-mug', title: 'A sustained change in the signal', tag: 'Alarm · chunk 29', failure: true, description: 'The accumulated score crosses the calibrated threshold at chunk 29, leaving 22 chunks before the episode ends.' },
            { file: 'simulation-can', title: 'An early warning during manipulation', tag: 'Alarm · chunk 11', failure: true, description: 'The monitor detects sustained geometric deviation at chunk 11, leaving 40 chunks before the episode ends.' },
        ],
        // Further bimanual rollouts from the same session, shown in the collapsible gallery.
        moreReal: [
            { group: 'Successful rollouts · no alarm', items: [
                { file: 'biarm-success-r17', title: 'Success · rollout 17', tag: 'No alarm', description: 'CUSUM peaks at 0.29 of the threshold over the 38 s rollout.' },
                { file: 'biarm-success-r07', title: 'Success · rollout 07', tag: 'No alarm', description: 'CUSUM peaks at 0.28 of the threshold over the 40 s rollout.' },
            ] },
            { group: 'Induced failures · alarm raised', failure: true, items: [
                { file: 'biarm-intervene-r03', title: 'Human intervention · rollout 03', tag: 'Alarm · 19.95 s', failure: true, description: 'An operator disturbs the workspace mid-task; CUSUM crosses the threshold at 19.95 s.' },
                { file: 'biarm-intervene-r00', title: 'Human intervention · rollout 00', tag: 'Alarm · 12.73 s', failure: true, description: 'The operator reaches in and moves the supplies; the alarm fires at 12.73 s and CUSUM climbs to 5.6× the threshold.' },
                { file: 'biarm-tray-r09', title: 'Tray removed · rollout 09', tag: 'Alarm · 20.97 s', failure: true, description: 'The target tray is pulled away. accel spikes and the alarm fires at 20.97 s.' },
                { file: 'biarm-occlusion-r18', title: 'Wrist occlusion · rollout 18', tag: 'Alarm · 14.30 s', failure: true, description: 'The left wrist camera is covered at 12.3 s; the alarm follows at 14.30 s.' },
            ] },
        ],
    },
    // Section 5.2 case study, two further wrist-occlusion rollouts (the paper’s Figure 5 shows two others).
    // Times in seconds since control start; accel = mean per-arm accel before → during the cover.
    perArm: [
        { file: 'biarm-perarm-left-r19', covered: 'left', rollout: 19, title: 'Left wrist camera covered', duration: 46.3, cover: [5.01, 12.2], alarms: { left: 6.05, right: 15.34 }, accel: { left: [.054, .125], right: [.053, .066] }, description: 'Only the left block bends: accel(ℓ) more than doubles while accel(r) rises only slightly. The left-arm CUSUM fires 1.0 s after the cover; the right arm crosses only 9.3 s later.' },
        { file: 'biarm-perarm-right-r20', covered: 'right', rollout: 20, title: 'Right wrist camera covered', duration: 43.8, cover: [13.33, 31.9], alarms: { left: 22.54, right: 16.86 }, accel: { left: [.058, .061], right: [.058, .079] }, description: 'The attribution mirrors: accel(r) departs from its baseline and the right-arm CUSUM fires 3.5 s after the cover, 5.7 s before the left arm.' },
    ],
    bibtex: `@inproceedings{rao2027geometry,
  title={The Geometry of Flow-Matching Uncertainty: A Cost-free
         Uncertainty Proxy and Its Application in Flow-based VLA
         Failure Detection},
  author={Rao, Ziyang and Zhao, Yiren and Fei, Ben and
          Guo, Yandong and Guo, Weiyu and Xiong, Hui},
  booktitle={Proceedings of the AAAI Conference on Artificial Intelligence},
  year={2027},
  url={https://arxiv.org/abs/2607.27933}
}`,
};
