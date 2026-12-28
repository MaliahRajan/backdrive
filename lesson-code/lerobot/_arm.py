"""The two-link arm, a demonstrator written as code, and a small network that copies it."""
import numpy as np

L1,L2=20.0,15.0
def hand(q):
    """Where the hand is, in cm, for joint angles in degrees."""
    a=np.radians(q[...,0]); b=a+np.radians(q[...,1])
    return np.stack([L1*np.cos(a)+L2*np.cos(b), L1*np.sin(a)+L2*np.sin(b)],-1)
def goal(box):
    """The joint angles that put the hand on the box (elbow up)."""
    x,y=box[...,0],box[...,1]
    c=(x*x+y*y-L1**2-L2**2)/(2*L1*L2); s=-np.sqrt(1-c*c)
    return np.degrees(np.stack([np.arctan2(y,x)-np.arctan2(L2*s,L1+L2*c), np.arctan2(s,c)],-1))
def expert(q, box):
    """The demonstrator: a fifth of the way to the goal each step, at most 5 degrees."""
    return np.clip(0.2 * (goal(box) - q), -5, 5)
START = np.array([90.0, -60.0])


def boxes(rng, n):
    return np.stack([rng.uniform(18, 28, n), rng.uniform(4, 12, n)], -1)


def demos(rng, n, spread, steps=30):
    """n demonstrations starting within `spread` degrees of START. Returns observations, actions."""
    X, Y = [], []
    box = boxes(rng, n)
    q = START + rng.uniform(-spread, spread, (n, 2))
    for t in range(steps):
        a = expert(q, box)
        X.append(np.hstack([q, box]))
        Y.append(a)
        q = q + a
    return np.vstack(X), np.vstack(Y)
def train(X, Y, hidden=32, steps=3000, rate=0.05):
    """One hidden layer, mean squared error, gradient descent. Returns the policy as a function."""
    rng = np.random.default_rng(0)
    mean, std = X.mean(0), X.std(0)
    out_mean, out_std = Y.mean(0), Y.std(0)
    A, B = (X - mean) / std, (Y - out_mean) / out_std
    n_in, n_out = X.shape[1], Y.shape[1]
    W1, b1 = rng.normal(0, 0.5, (n_in, hidden)), np.zeros(hidden)
    W2, b2 = rng.normal(0, 0.1, (hidden, n_out)), np.zeros(n_out)
    for _ in range(steps):
        H = np.maximum(0, A @ W1 + b1)
        slope = 2 * (H @ W2 + b2 - B) / len(A)      # of the squared error, at the output
        back = (slope @ W2.T) * (H > 0)             # passed back through ReLU
        W2 -= rate * H.T @ slope
        b2 -= rate * slope.sum(0)
        W1 -= rate * A.T @ back
        b1 -= rate * back.sum(0)

    def policy(obs):
        H = np.maximum(0, (obs - mean) / std @ W1 + b1)
        return (H @ W2 + b2) * out_std + out_mean

    return policy


def rollout(policy, rng, n, spread, steps=40):
    """Let the policy drive n times. Returns the observations it met and how far each try missed."""
    box = boxes(rng, n)
    q = START + rng.uniform(-spread, spread, (n, 2))
    seen = []
    for t in range(steps):
        obs = np.hstack([q, box])
        seen.append(obs)
        q = q + policy(obs)
    return np.vstack(seen), np.linalg.norm(hand(q) - box, axis=1)


def success(policy, spread, n=500):
    """Share of 500 tries that end within 2 cm of the box."""
    miss = rollout(policy, np.random.default_rng(2), n, spread)[1]
    return (miss < 2).mean()
