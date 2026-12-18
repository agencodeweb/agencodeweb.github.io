"""Scripted closed-loop bimanual squeeze-lift policy (no learning).

Two XArm7+XHand arms. Each palm is turned to face the object along world x,
placed beside the object's live point cloud, pressed in by a fixed depth
past the measured surface, then the pair lifts. Arm targets come from
damped-least-squares IK on the provided kinematic tree with model-based
gravity compensation (body masses embedded below).
"""
import numpy as np

BODIES = {'dual_base': [1e-06, 0.0, 0.0, 0.0], 'right_link_base': [0.88556, -0.021131, -0.00163, 0.056488], 'right_link1': [2.382, -0.0002, 0.02905, -0.01233], 'right_link2': [1.869, 0.00022, -0.12856, 0.01735], 'right_link3': [1.6383, 0.0466, -0.02463, -0.00768], 'right_link4': [1.7269, 0.07047, -0.11575, 0.012], 'right_link5': [1.3203, -0.00032, 0.01604, -0.026], 'right_link6': [1.325, 0.06469, 0.03278, 0.02141], 'right_link7': [0.17, 0.0, -0.00677, -0.01098], 'right_xhand_xarm_90_degree_mount': [0.288731, 0.050896, 0.034985, 0.037517], 'right_hand_link': [0.530025, -0.00714, 0.003422, -0.058481], 'right_hand_index_bend_link': [0.067784, 8.1e-05, 0.000676, 0.004209], 'right_hand_index_rota_link1': [0.063022, -0.00014, -0.000801, -0.035604], 'right_hand_index_rota_link2': [0.017992, -0.000339, 1.9e-05, -0.023133], 'right_hand_index_rota_tip': [0.0, -0.0, 0.0, -0.0], 'right_hand_mid_link1': [0.063022, -0.00014, -0.000801, -0.035604], 'right_hand_mid_link2': [0.017992, -0.000339, 1.9e-05, -0.023133], 'right_hand_mid_tip': [0.0, 0.0, 0.0, -0.000393], 'right_hand_pinky_link1': [0.063022, -0.00014, -0.000801, -0.035604], 'right_hand_pinky_link2': [0.017992, -0.000339, 1.9e-05, -0.023133], 'right_hand_pinky_tip': [0.0, 0.0, 0.0, 0.0], 'right_hand_ring_link1': [0.063022, -0.00014, -0.000801, -0.035604], 'right_hand_ring_link2': [0.017992, -0.000339, 1.9e-05, -0.023133], 'right_hand_ring_tip': [0.0, -0.0, 0.0, 0.0], 'right_hand_thumb_bend_link': [0.009855, 0.014529, -0.000901, -0.000128], 'right_hand_thumb_rota_link1': [0.153265, 0.027924, -0.000128, -0.000273], 'right_hand_thumb_rota_link2': [0.0374, 0.02247, -0.000691, 0.003022], 'right_hand_thumb_rota_tip': [0.0, 0.0, -0.0, 0.0], 'left_link_base': [0.88556, -0.021131, -0.00163, 0.056488], 'left_link1': [2.382, -0.0002, 0.02905, -0.01233], 'left_link2': [1.869, 0.00022, -0.12856, 0.01735], 'left_link3': [1.6383, 0.0466, -0.02463, -0.00768], 'left_link4': [1.7269, 0.07047, -0.11575, 0.012], 'left_link5': [1.3203, -0.00032, 0.01604, -0.026], 'left_link6': [1.325, 0.06469, 0.03278, 0.02141], 'left_link7': [0.17, 0.0, -0.00677, -0.01098], 'left_xhand_xarm_90_degree_mount': [0.288731, 0.050896, 0.034985, 0.037517], 'left_hand_link': [0.530025, -0.00714, -0.003422, -0.058481], 'left_hand_index_bend_link': [0.067784, 8.1e-05, -0.000676, 0.004209], 'left_hand_index_rota_link1': [0.063022, -0.00014, 0.000801, -0.035604], 'left_hand_index_rota_link2': [0.017992, -0.000339, -1.9e-05, -0.023133], 'left_hand_index_rota_tip': [0.0, -0.0, -0.0, -0.0], 'left_hand_mid_link1': [0.063022, -0.00014, 0.000801, -0.035604], 'left_hand_mid_link2': [0.017992, -0.000339, -1.9e-05, -0.023133], 'left_hand_mid_tip': [0.0, 0.0, -0.0, -0.000393], 'left_hand_pinky_link1': [0.063022, -0.00014, 0.000801, -0.035604], 'left_hand_pinky_link2': [0.017992, -0.000339, -1.9e-05, -0.023133], 'left_hand_pinky_tip': [0.0, 0.0, -0.0, 0.0], 'left_hand_ring_link1': [0.063022, -0.00014, 0.000801, -0.035604], 'left_hand_ring_link2': [0.017992, -0.000339, -1.9e-05, -0.023133], 'left_hand_ring_tip': [0.0, -0.0, -0.0, 0.0], 'left_hand_thumb_bend_link': [0.009855, 0.014529, 0.000901, -0.000128], 'left_hand_thumb_rota_link1': [0.153265, 0.027924, 0.000128, -0.000273], 'left_hand_thumb_rota_link2': [0.0374, 0.02247, 0.000691, 0.003022], 'left_hand_thumb_rota_tip': [0.0, 0.0, 0.0, 0.0]}

G = np.array([0., 0., -9.81])
SIDES = (('right', 0), ('left', 19))


def rotvec_matrix(axis, angle):
    x, y, z = axis
    c, s = np.cos(angle), np.sin(angle)
    C = 1 - c
    return np.array([[c + x*x*C, x*y*C - z*s, x*z*C + y*s],
                     [y*x*C + z*s, c + y*y*C, y*z*C - x*s],
                     [z*x*C - y*s, z*y*C + x*s, c + z*z*C]])


def rot_log(R):
    cos = np.clip((np.trace(R) - 1) / 2, -1., 1.)
    ang = np.arccos(cos)
    if ang < 1e-8:
        return np.zeros(3)
    if ang > np.pi - 1e-4:
        w, v = np.linalg.eigh((R + R.T) / 2)
        axis = v[:, np.argmax(w)]
        return axis * ang
    return ang / (2*np.sin(ang)) * np.array([R[2, 1]-R[1, 2], R[0, 2]-R[2, 0], R[1, 0]-R[0, 1]])


def slerp_R(R0, R1, t):
    return R0 @ rotvec_matrix_vec(rot_log(R0.T @ R1) * t)


def rotvec_matrix_vec(v):
    a = np.linalg.norm(v)
    if a < 1e-12:
        return np.eye(3)
    return rotvec_matrix(v / a, a)


def smooth(t):
    t = min(max(t, 0.), 1.)
    return t*t*(3 - 2*t)


class Kin:
    """Full-tree FK, per-arm chain IK and gravity torques."""

    def __init__(self, description, config):
        self.joints = description['joints']
        self.root = description['root']
        for j in self.joints:
            j['_o'] = np.asarray(j['origin'], float)
            j['_a'] = np.asarray(j['axis'], float)
            n = np.linalg.norm(j['_a'])
            if n > 0:
                j['_a'] = j['_a'] / n
        self.children = {}
        for j in self.joints:
            self.children.setdefault(j['parent'], []).append(j)
        self.by_child = {j['child']: j for j in self.joints}
        self.chains = {}
        self.subtree = {}
        for side, off in SIDES:
            chain = []
            cur = side + '_hand_link'
            while cur in self.by_child:
                chain.append(self.by_child[cur])
                cur = self.by_child[cur]['parent']
            chain = chain[::-1]
            self.chains[side] = chain
            arm = [j for j in chain if j['index'] is not None]
            assert [j['index'] for j in arm] == list(range(off, off+7)), 'arm chain'
            for j in arm:
                self.subtree[j['index']] = self.descendants(j['child'])
        self.elbow_gain = 0.1
        self.surf = {k: np.asarray(v, float)[::4] for k, v in description['surface'].items()}
        self.lower = np.asarray(config['joint_lower_limits'], float)
        self.upper = np.asarray(config['joint_upper_limits'], float)

    def descendants(self, link):
        out = [link]
        for j in self.children.get(link, []):
            out += self.descendants(j['child'])
        return out

    def transforms(self, q):
        T = {self.root: np.eye(4)}
        stack = [self.root]
        while stack:
            p = stack.pop()
            for j in self.children.get(p, []):
                M = T[p] @ j['_o']
                if j['index'] is not None:
                    m = np.eye(4)
                    if j['type'] == 'prismatic':
                        m[:3, 3] = q[j['index']] * j['_a']
                    else:
                        m[:3, :3] = rotvec_matrix(j['_a'], q[j['index']])
                    M = M @ m
                T[j['child']] = M
                stack.append(j['child'])
        return T

    def chain_fk(self, side, qa):
        """Return palm transform, joint world axes and origins for 7 arm joints."""
        T = np.eye(4)
        axes, origins = [], []
        off = 0 if side == 'right' else 19
        for j in self.chains[side]:
            T = T @ j['_o']
            if j['index'] is not None:
                axes.append(T[:3, :3] @ j['_a'])
                origins.append(T[:3, 3].copy())
                m = np.eye(4)
                m[:3, :3] = rotvec_matrix(j['_a'], qa[j['index'] - off])
                T = T @ m
        return T, np.array(axes), np.array(origins)

    def ik(self, side, target, qa0, iters=30, wrot=0.25, posture=None, wpost=0.02, nstep=0.01, null_every=False):
        off = 0 if side == 'right' else 19
        lo, hi = self.lower[off:off+7], self.upper[off:off+7]
        qa = qa0.copy()
        for it in range(iters):
            T, ax, org = self.chain_fk(side, qa)
            ep = target[:3, 3] - T[:3, 3]
            er = rot_log(target[:3, :3] @ T[:3, :3].T)
            e = np.r_[ep, wrot*er]
            use_null = null_every or it == 0
            if np.linalg.norm(ep) < 2e-4 and np.linalg.norm(er) < 2e-3 and not use_null:
                break
            J = np.vstack((np.cross(ax, T[:3, 3] - org).T, wrot*ax.T))
            lam = 1e-3 + 0.05*np.linalg.norm(e)**2
            A = J @ J.T + lam*np.eye(6)
            dq = J.T @ np.linalg.solve(A, e)
            N = np.eye(7) - J.T @ np.linalg.solve(A, J)
            # elbow-up: raise the joint-4 axis point (columns of joints 1-3)
            g = np.zeros(7)
            for k in range(3):
                g[k] = np.cross(ax[k], org[3] - org[k])[2]
            for k in range(5):
                g[k] += np.cross(ax[k], org[5] - org[k])[2]
            if use_null:
                dn = self.elbow_gain*g
                if posture is not None:
                    dn = dn + wpost*(posture - qa)
                dn = N @ dn
                nn = np.max(np.abs(dn))
                if nn > nstep:
                    dn *= nstep/nn
                dq += dn
            n = np.max(np.abs(dq))
            if n > 0.3:
                dq *= 0.3/n
            qa = np.clip(qa + dq, lo + 1e-4, hi - 1e-4)
        T, _, _ = self.chain_fk(side, qa)
        return qa, T

    def clearance(self, side, qa, q_full):
        q = q_full.copy()
        off = 0 if side == 'right' else 19
        q[off:off+7] = qa
        T = self.transforms(q)
        zmin = 9.
        for k, pts in self.surf.items():
            if not k.startswith(side) or k.endswith('link_base') or k.startswith(side + '_hand'):
                continue
            p = pts @ T[k][:3, :3].T + T[k][:3, 3]
            m = (np.abs(p[:, 0]) < 0.45) & (np.abs(p[:, 1]) < 0.45)
            if m.any():
                zmin = min(zmin, p[m, 2].min())
        return zmin

    def plan_ik(self, side, target, seeds, q_full):
        best = None
        for sd in seeds:
            qa = sd.copy()
            for gain in (0.3, 0.1, 0.0):
                self.elbow_gain = gain
                qa, T = self.ik(side, target, qa, iters=80, nstep=0.05, null_every=True)
            self.elbow_gain = 0.1
            ep = np.linalg.norm(T[:3, 3] - target[:3, 3])
            er = np.linalg.norm(rot_log(target[:3, :3] @ T[:3, :3].T))
            cl = self.clearance(side, qa, q_full)
            score = -min(cl, 0.08) + 5*ep + 0.5*er + 0.002*np.linalg.norm(qa - seeds[0])
            if best is None or score < best[0]:
                best = (score, qa, cl, ep, er)
        return best

    def gravity_torque(self, q, T=None, extra=None):
        """Torque that gravity exerts on each arm joint (38 vector, arms only)."""
        if T is None:
            T = self.transforms(q)
        tau = np.zeros(len(q))
        com = {}
        for b, v in BODIES.items():
            if b in T and v[0] > 1e-4:
                com[b] = (v[0], T[b][:3, :3] @ np.asarray(v[1:4]) + T[b][:3, 3])
        for side, off in SIDES:
            for j in self.chains[side]:
                if j['index'] is None:
                    continue
                i = j['index']
                Tp = T[j['parent']] @ j['_o']
                o = Tp[:3, 3]
                a = Tp[:3, :3] @ j['_a']
                t = 0.
                for b in self.subtree[i]:
                    if b in com:
                        m, c = com[b]
                        t += a @ np.cross(c - o, m*G)
                if extra is not None and side in extra:
                    p, f = extra[side]
                    t += a @ np.cross(p - o, f)
                tau[i] = t
        return tau


# Palm orientation: palm normal along world -x (right) / +x (left),
# index side up (+z), fingers along +y. Same matrix for both hands.
R_GRASP = np.array([[0., -1., 0.], [0., 0., -1.], [1., 0., 0.]])
FINGER_OPEN = np.array([0.0, 0.0, 0.0, 0.0, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05])
FINGER_GRASP = np.array([0.0, 0.0, 0.0, 0.0, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25])

PALM_HALF = 0.019      # palm surface offset along palm normal
PALM_LOW = 0.052       # pinky-side edge below hand origin when rotated
CLEAR_Z = 0.018        # minimum clearance of the low edge above table
HAND_LEN = 0.206


class Policy:
    P = dict(t_up=20, t_down=38, t_close=52, t_settle=60, t_lift=92,
             margin=0.035, depth=0.010, f_des=80., k_obj=0.15, k_f=0.0004, depth_max=0.08, lift=0.10, y_center=0.03, kp_int=0.3)

    def __init__(self, references, geometry, config):
        self.kin = Kin(geometry.description, config)
        self.config = config
        self.K = np.zeros(38)
        self.K[[*range(0, 7), *range(19, 26)]] = 600.
        self.plan = None
        self.qcmd = None
        self.corr = {'right': np.zeros(3), 'left': np.zeros(3)}
        self.last_targets = {}
        self.zoff = 0.
        self.depth = {'right': self.P['depth'], 'left': self.P['depth']}
        self.fx = {'right': 0., 'left': 0.}
        self.ocorr = np.zeros(2)

    # ---------- perception ----------
    def band(self, pts, z_lo, z_hi, y_lo, y_hi):
        m = (pts[:, 2] >= z_lo) & (pts[:, 2] <= z_hi) & (pts[:, 1] >= y_lo) & (pts[:, 1] <= y_hi)
        return pts[m] if m.sum() >= 5 else pts

    def make_plan(self, obs):
        P = self.P
        pts = np.asarray(obs['object_points'], float)
        q = np.asarray(obs['q'], float)
        lo, hi = pts.min(0), pts.max(0)
        c = (lo + hi) / 2
        # contact height: palm centre near object mid-height, low edge clear
        zc = max(c[2], CLEAR_Z + PALM_LOW - 0.005)
        zc = min(zc, hi[2] - 0.02) if hi[2] - 0.02 > CLEAR_Z + PALM_LOW - 0.005 else CLEAR_Z + PALM_LOW - 0.005
        z_h = zc + 0.005
        z_h = max(z_h, CLEAR_Z + PALM_LOW)
        y_h = c[1] - P['y_center']
        T = self.kin.transforms(q)
        start = {s: T[s + '_hand_link'].copy() for s, _ in SIDES}
        b = self.band(pts, z_h - PALM_LOW, z_h + 0.04, y_h, y_h + HAND_LEN)
        self.plan = dict(c=c, lo=lo, hi=hi, z_h=z_h, y_h=y_h, start=start,
                         x_out={'right': hi[0] + PALM_HALF + P['margin'],
                                'left': lo[0] - PALM_HALF - P['margin']},
                         x_wide={'right': max(hi[0] + PALM_HALF + P['margin'], c[0] + 0.18),
                                 'left': min(lo[0] - PALM_HALF - P['margin'], c[0] - 0.18)},
                         z_up=max(hi[2] + 0.10, max(start['right'][2, 3], start['left'][2, 3])),
                         band_r=b[:, 0].max(), band_l=b[:, 0].min())
        self.qcmd = q.copy()
        self.q0 = q.copy()
        rng = np.random.default_rng(0)
        self.qkey = {}
        for side, off in SIDES:
            q0a = q[off:off+7]
            T2 = np.eye(4); T2[:3, :3] = R_GRASP
            T2[:3, 3] = [self.plan['x_out'][side], y_h, z_h]
            seeds = [q0a] + [q0a + rng.uniform(-0.6, 0.6, 7) for _ in range(5)]
            best = self.kin.plan_ik(side, T2, seeds, q)
            q2 = best[1]
            T1 = np.eye(4); T1[:3, :3] = R_GRASP
            T1[:3, 3] = [self.plan['x_wide'][side], y_h, self.plan['z_up']]
            q1, _ = self.kin.ik(side, T1, q2.copy(), iters=100, posture=q2, wpost=0.3, nstep=0.05, null_every=True)
            self.qkey[side] = dict(q1=q1, q2=q2, clear=best[2])

    def surface_x(self, pts, side, z_h, y_h):
        b = self.band(pts, z_h - PALM_LOW, z_h + 0.04, y_h, y_h + HAND_LEN)
        return b[:, 0].max() if side == 'right' else b[:, 0].min()

    def force_update(self, q, obs):
        P = self.P
        prev = np.asarray(obs['previous_target'], float)
        G = self.kin.gravity_torque(q)
        qdot = np.asarray(obs.get('qdot', np.zeros(38)), float)
        for side, off in SIDES:
            sgn = 1. if side == 'right' else -1.
            sl = slice(off, off+7)
            tau = 600.*(prev[sl] - q[sl]) - 42.*qdot[sl] + G[sl]
            T, ax, org = self.kin.chain_fk(side, q[sl])
            J = np.vstack((np.cross(ax, T[:3, 3] - org).T, ax.T))
            F = np.linalg.lstsq(J.T, tau, rcond=None)[0]
            f_in = -sgn*F[0]          # inward push on the object
            self.fx[side] = 0.6*self.fx[side] + 0.4*f_in
        err = P['f_des'] - 0.5*(self.fx['right'] + self.fx['left'])
        d = float(np.clip(self.depth['right'] + P['k_f']*err, 0.0, P['depth_max']))
        self.depth = {'right': d, 'left': d}

    # ---------- control ----------
    def act(self, obs):
        step = int(obs['step'])
        q = np.asarray(obs['q'], float)
        pts = np.asarray(obs['object_points'], float)
        if self.plan is None:
            self.make_plan(obs)
        P, pl = self.P, self.plan
        phase = 'approach'
        lift = 0.
        if step >= P['t_settle']:
            lift = P['lift'] * smooth((step - P['t_settle']) / (P['t_lift'] - P['t_settle']))
        qd = self.qcmd.copy()
        if True:
            targets = {}
            for side, off in SIDES:
                sgn = 1. if side == 'right' else -1.
                Tt = np.eye(4)
                Tt[:3, :3] = R_GRASP
                if step < P['t_up']:
                    s = smooth((step + 1) / P['t_up'])
                    S = pl['start'][side]
                    Tt[:3, :3] = slerp_R(S[:3, :3], R_GRASP, s)
                    p1 = np.array([pl['x_wide'][side], pl['y_h'], pl['z_up']])
                    Tt[:3, 3] = S[:3, 3] + (p1 - S[:3, 3]) * s
                elif step < P['t_down']:
                    s = smooth((step + 1 - P['t_up']) / (P['t_down'] - P['t_up']))
                    xw, xo = pl['x_wide'][side], pl['x_out'][side]
                    Tt[:3, 3] = [xw + (xo - xw)*smooth(2*s), pl['y_h'], pl['z_up'] + (pl['z_h'] - pl['z_up']) * s]
                else:
                    if 'anchor' not in pl:
                        pl['anchor'] = (pts[:, 0].min() + pts[:, 0].max()) / 2
                    cx = (pts[:, 0].min() + pts[:, 0].max()) / 2
                    surf = self.surface_x(pts, side, pl['z_h'] + lift + self.zoff, pl['y_h'])
                    x_contact = pl['anchor'] + self.ocorr[0] + (surf - cx) + sgn * (PALM_HALF - self.depth[side])
                    s = smooth((step + 1 - P['t_down']) / (P['t_close'] - P['t_down']))
                    x = pl['x_out'][side] + (x_contact - pl['x_out'][side]) * s
                    Tt[:3, 3] = [x, pl['y_h'] + self.ocorr[1], pl['z_h'] + lift]
                    phase = 'close' if step < P['t_settle'] else ('lift' if step < P['t_lift'] else 'hold')
                targets[side] = Tt
            if step >= P['t_close'] - 4:
                self.force_update(q, obs)
            ctr = (pts.min(0) + pts.max(0)) / 2
            if step >= P['t_settle']:
                e = pl['c'][:2] - ctr[:2]
                self.ocorr = np.clip(self.ocorr + P['k_obj']*e, -0.06, 0.06)
            if step >= P['t_down']:
                for side, off in SIDES:
                    Tm, _, _ = self.kin.chain_fk(side, q[off:off+7])
                    err = self.last_targets[side][:3, 3] - Tm[:3, 3] if side in self.last_targets else np.zeros(3)
                    self.corr[side][1:] = np.clip(self.corr[side][1:] + P['kp_int'] * err[1:], -0.05, 0.05)
            self.last_targets = {k: v.copy() for k, v in targets.items()}
            for side, off in SIDES:
                Tc = targets[side].copy()
                Tc[:3, 3] += self.corr[side]
                post = self.qkey[side]['q1'] if step < P['t_up'] else self.qkey[side]['q2']
                qa, _ = self.kin.ik(side, Tc, qd[off:off+7], posture=post, wpost=0.3, nstep=0.03)
                qd[off:off+7] = qa
        fing = (FINGER_OPEN if step < P['t_close'] else FINGER_GRASP).copy()
        if step < P['t_up']:
            fing[0] = self.q0[7] * (1 - smooth((step - 0.3*P['t_up']) / (0.7*P['t_up'])))
        for side, off in SIDES:
            qd[off+7:off+19] = fing
        self.qcmd = qd
        tau = self.kin.gravity_torque(qd)
        target = qd.copy()
        arm = self.K > 0
        target[arm] = qd[arm] - tau[arm] / self.K[arm]
        target = np.clip(target, self.kin.lower, self.kin.upper)
        return {'target': target, 'phase': phase}
