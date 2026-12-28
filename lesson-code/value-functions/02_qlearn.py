# Q-learning on the same row of places, starting each episode at place 2.
def learn(epsilon, episodes, alpha=0.5, gamma=0.9, seed=2026):
    state = [seed]
    def chance():                               # the same numbers every run
        state[0] = state[0] * 48271 % 2147483647
        return state[0] / 2147483647
    for _ in range(10):
        chance()
    q = [[0.0, 0.0] for _ in range(7)]          # q[place] = [left, right]
    found = 0
    for _ in range(episodes):
        place = 2
        for _ in range(100):
            left, right = q[place]
            if chance() < epsilon or left == right:
                a = 0 if chance() < 0.5 else 1      # explore
            else:
                a = 0 if left > right else 1        # greedy
            there = place + (1 if a == 1 else -1)
            reward = 1.0 if there == 0 else 10.0 if there == 6 else 0.0
            future = 0.0 if there in (0, 6) else max(q[there])
            q[place][a] += alpha * (reward + gamma * future - q[place][a])
            place = there
            if place in (0, 6):
                break
        found += place == 6
    return q, found

print("epsilon  episodes  times +10 reached   Q(2,left)  Q(2,right)")
for epsilon in (0.0, 0.1, 0.5, 1.0):
    for episodes in (20, 100):
        q, found = learn(epsilon, episodes)
        print(f"{epsilon:5.1f}    {episodes:5d}    {found:8d}            {q[2][0]:6.2f}     {q[2][1]:6.2f}")
