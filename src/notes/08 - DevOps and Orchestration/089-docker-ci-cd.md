---
type: study-topic
area: Data Engineering
topic: "Docker & CI/CD"
source_url: "https://chatgpt.com/share/6957640e-8974-800b-ae69-bded0266b588"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/08-devops-and-orchestration
---

# Docker & CI/CD

**Source:** https://chatgpt.com/share/6957640e-8974-800b-ae69-bded0266b588

---

## Overview

You're basically trying to teach code how to grow legs, walk out of Git, and calmly install itself inside an EKS cluster without knocking over production. A noble quest. Let's design this like engineers, not cargo cultists.

I'll give you a clean, production-grade CI/CD framework, explain why each piece exists, and show two sane variants: Push-based and GitOps (pull-based). Then we'll lock in best practices so this thing doesn't turn into a YAML swamp.

### Big Picture (Mental Model)

- **Source of truth:** Git
- **Build system:** CI
- **Runtime control plane:** EKS
- **Deployment authority:** either CI or cluster itself

The single most important decision is this: **Does CI push to the cluster, or does the cluster pull from Git?**

That decision shapes everything else.

---

## Option 1: GitOps (Recommended, Especially for EKS)

This is the modern, battle-tested approach.

### Core Idea

- Git contains desired state
- Cluster pulls changes
- Humans never `kubectl apply` in prod

### Key Components

- Git repo(s)
- CI tool (build + test only)
- Container registry (ECR)
- GitOps controller inside EKS (Argo CD or Flux)

### Architecture Flow

1. Developer pushes code to Git
2. CI:
   - Runs tests
   - Builds Docker image
   - Pushes image to ECR
   - Updates Kubernetes manifests (image tag)
3. GitOps controller detects Git change
4. Controller reconciles cluster → desired state

### Repo Structure (Important)

Split responsibilities. This saves lives.

```
├── app-repo/
│   ├── src/
│   ├── Dockerfile
│   └── ci/
│
└── infra-repo/
    ├── k8s/
    │   ├── base/
    │   └── overlays/
    │       ├── dev/
    │       ├── uat/
    │       └── prod/
```

**Why?**
- App teams move fast
- Infra stays controlled
- Rollbacks are Git commits, not panic attacks

### CI Example (GitHub Actions Style)

**CI Responsibilities Only:**
- Build
- Test
- Push image
- Update manifest

```yaml
name: Build and Push

on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Build image
        run: |
          docker build -t myapp:${{ github.sha }} .

      - name: Push to ECR
        run: |
          docker tag myapp:${{ github.sha }} \
            <account>.dkr.ecr.<region>.amazonaws.com/myapp:${{ github.sha }}
          docker push <account>.dkr.ecr.<region>.amazonaws.com/myapp:${{ github.sha }}

      - name: Update manifest repo
        run: |
          sed -i "s|image:.*|image: myapp:${{ github.sha }}|" deployment.yaml
          git commit -am "Update image"
          git push
```

**CI never talks to the cluster. That's the elegance.**

### Deployment with Argo CD

Inside EKS:
- Argo CD watches Git
- Applies manifests
- Detects drift
- Supports rollback

Argo becomes your Kubernetes air traffic controller.

---

## Option 2: Push-based CI/CD (Simpler, Less Safe)

This is the classic approach.

### Core Idea

- CI builds
- CI authenticates to EKS
- CI runs `kubectl apply`

### Architecture Flow

1. Push to Git
2. CI builds + tests
3. CI assumes IAM role
4. CI updates kubeconfig
5. `kubectl apply -f`

### When This Is Acceptable

- Small teams
- Non-prod
- POCs
- Tight deadlines

### Downsides

- CI has cluster credentials
- No automatic drift detection
- Rollbacks are manual

---

## Security Model (This Is Where Seniors Stand Out)

### IAM

- CI uses IAM Role with OIDC
- No long-lived AWS keys
- Fine-grained permissions:
  - ECR push
  - (optionally) EKS access

### Kubernetes

- Use IRSA for workloads
- CI role ≠ runtime role

### Secrets

- Kubernetes Secrets (baseline)
- AWS Secrets Manager (better)
- External Secrets Operator (best)

---

## Deployment Strategy (Don't Skip This)

Use progressive delivery:

- Rolling updates (default)
- Blue/Green (for APIs)
- Canary (for high-risk changes)

GitOps tools support this cleanly.

---

## Observability Hooks

A CI/CD framework without visibility is a haunted house.

**Minimum:**
- Pod health & rollout status
- Application logs
- Deployment history

**Nice:**
- Argo CD UI
- Prometheus + Grafana
- Alert on failed syncs

---

## My Strong Recommendation for You

Given your background (Spark, AWS, MWAA, ETL, production systems):

👉 **GitOps with Argo CD on EKS**

It aligns with:
- Immutable infrastructure
- Auditability
- Controlled rollouts
- Clean separation of concerns

It also interviews extremely well.

---

## How This Evolves Later

- Multi-cluster (dev / prod)
- Helm or Kustomize
- Feature-flag driven releases
- Progressive delivery with Argo Rollouts

This framework grows without collapsing under its own YAML.

---

## Next Natural Continuation

- Designing multi-environment promotion (dev → uat → prod)
- Walking through a real EKS + Argo CD bootstrap from zero

---

## Deep Dive: Option 1 with Code and Requirements

Excellent choice. GitOps is one of those ideas that feels mystical at first and then suddenly clicks—and once it clicks, you never want to go back. Let's go slow, concrete, and mechanical, like we're assembling a machine on a workbench.

**Assumptions:**
- You know Git and Docker at a basic level
- You're new to Kubernetes + GitOps
- You want working code + clear mental models
- No hand-wavy "magic happens here" zones

### 0. What You Are Actually Building (Plain English)

You want this invariant:

> Whatever is written in Git is exactly what runs in EKS.

Not "mostly". Not "unless someone hotfixed prod".

**Exactly.**

GitOps enforces this by giving the cluster eyes (it watches Git) and hands (it applies changes).

### 1. High-Level Architecture (Option 1: GitOps)

**Actors:**
- Git → source of truth
- CI pipeline → builds artifacts
- Container registry → stores images
- EKS → runs workloads
- Argo CD → reconciles Git → cluster

**Key Idea:**
- CI never touches the cluster
- Argo CD never builds images
- Clean separation of powers

### 2. Repositories (This Is Non-Negotiable)

**Repo 1: Application repo (myapp)**
```
myapp/
├── src/
│   └── app.py
├── Dockerfile
└── .github/workflows/ci.yaml
```

**Purpose:**
- Application code
- Build logic
- Tests
- Image creation

**Repo 2: Deployment repo (myapp-gitops)**
```
myapp-gitops/
├── apps/
│   └── myapp/
│       ├── deployment.yaml
│       ├── service.yaml
│       └── kustomization.yaml
└── environments/
    ├── dev/
    ├── uat/
    └── prod/
```

**Purpose:**
- Kubernetes manifests
- Environment separation
- Release history

Think of this repo as "what prod should look like", written down.

### 3. Application Code (Minimal Example)

**src/app.py**
```python
from flask import Flask
app = Flask(__name__)

@app.route("/")
def hello():
    return "Hello from GitOps on EKS!"

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8080)
```

**Dockerfile**
```dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY src/ /app
RUN pip install flask
EXPOSE 8080
CMD ["python", "app.py"]
```

This image is immutable. No SSH. No patching. Rebuild or die.

### 4. CI Pipeline (GitHub Actions)

CI does four things only:
- Checkout code
- Build image
- Push to ECR
- Update GitOps repo

**.github/workflows/ci.yaml**
```yaml
name: Build and Push Image

on:
  push:
    branches: [ main ]

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::<account-id>:role/github-ecr-role
          aws-region: ap-south-1

      - name: Login to ECR
        run: |
          aws ecr get-login-password \
          | docker login \
            --username AWS \
            --password-stdin <account>.dkr.ecr.ap-south-1.amazonaws.com

      - name: Build and push image
        run: |
          IMAGE_TAG=${GITHUB_SHA}
          docker build -t myapp:$IMAGE_TAG .
          docker tag myapp:$IMAGE_TAG \
            <account>.dkr.ecr.ap-south-1.amazonaws.com/myapp:$IMAGE_TAG
          docker push \
            <account>.dkr.ecr.ap-south-1.amazonaws.com/myapp:$IMAGE_TAG
```

At this point:
- Image exists
- Nothing is deployed yet
- Cluster is untouched

Good. That's discipline.

### 5. Kubernetes Manifests (GitOps Repo)

**deployment.yaml**
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: myapp
spec:
  replicas: 2
  selector:
    matchLabels:
      app: myapp
  template:
    metadata:
      labels:
        app: myapp
    spec:
      containers:
      - name: myapp
        image: <account>.dkr.ecr.ap-south-1.amazonaws.com/myapp:PLACEHOLDER
        ports:
        - containerPort: 8080
```

That `PLACEHOLDER` is intentional. CI will replace it.

**service.yaml**
```yaml
apiVersion: v1
kind: Service
metadata:
  name: myapp
spec:
  type: ClusterIP
  selector:
    app: myapp
  ports:
  - port: 80
    targetPort: 8080
```

**kustomization.yaml**
```yaml
resources:
  - deployment.yaml
  - service.yaml
```

Kustomize lets you override images cleanly per environment later.

### 6. CI Updates the GitOps Repo (Critical Step)

Add a step in CI:

```bash
git clone https://github.com/your-org/myapp-gitops.git
cd myapp-gitops/apps/myapp

kustomize edit set image \
  myapp=<account>.dkr.ecr.ap-south-1.amazonaws.com/myapp:${GITHUB_SHA}

git commit -am "Deploy myapp ${GITHUB_SHA}"
git push
```

This commit is the deployment event.
Not `kubectl apply`.
A Git commit.

### 7. Installing Argo CD in EKS

Argo CD lives inside the cluster and watches Git.

**Install**
```bash
kubectl create namespace argocd
kubectl apply -n argocd \
  -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml
```

**Expose UI (temporary):**
```bash
kubectl port-forward svc/argocd-server -n argocd 8080:443
```

### 8. Argo CD Application (This Wires Everything)

**application.yaml**
```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: myapp
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/your-org/myapp-gitops.git
    targetRevision: main
    path: apps/myapp
  destination:
    server: https://kubernetes.default.svc
    namespace: myapp
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
```

**Apply once:**
```bash
kubectl apply -f application.yaml
```

From this moment:
- Argo CD watches Git
- Detects changes
- Applies them
- Fixes drift automatically

You've given the cluster eyes and hands.

### 9. What Happens on Every Commit (End-to-End)

1. You push code
2. CI builds image
3. CI pushes image
4. CI commits new image tag to GitOps repo
5. Argo CD sees Git change
6. Argo CD updates Deployment
7. Kubernetes rolls pods
8. Old version dies peacefully

No SSH.
No manual commands.
No "works on my machine".

### 10. Why This Scales Beautifully

- Rollback = `git revert`
- Audit = Git history
- Drift = auto-corrected
- Access = no prod `kubectl` for humans
- Security = CI has no cluster creds

This is why serious platforms converge here.

### 11. What We Intentionally Skipped (Next Layers)

- Helm vs Kustomize
- Secrets (External Secrets + AWS Secrets Manager)
- Ingress / ALB
- Multi-env promotion
- Canary / blue-green

Those build on this foundation.

**Natural next step:**
We can:
- Add dev → uat → prod promotion
- Add Helm instead of raw YAML
- Add ALB + ingress
- Add rollback and failure scenarios

Each of those is a layer, not a rewrite.

This framework is now solid enough to carry them.

---

## Building Intuition: Why GitOps Feels Alien at First

Good. This is the right moment to be confused 🙂

What's happening is not that GitOps is hard — it's that your brain is still holding on to an old mental model that no longer applies.

So let's throw away YAML, Argo CD, CI tools for a moment and rebuild intuition from first principles. No code. No buzzwords. Just control and responsibility.

### Step 1: How Deployment Used to Work (The Old Intuition)

Imagine one person doing everything.

- You write code
- You build it
- You log into a server
- You copy files
- You restart the app

This feels natural because cause and effect are immediate.

"I changed code → I logged in → I deployed"

Your brain likes this because you are the actor.

### Step 2: What CI/CD Already Changed (Without You Noticing)

Now replace "you" with CI.

- You push code to Git
- CI builds and deploys

You already accepted this abstraction.

Important shift happened here:
- You stopped touching the server
- CI became a robot you trust

Still fine, because CI pushes changes.

### Step 3: Where GitOps Breaks Intuition

GitOps removes the last thing you're emotionally attached to: **"Deploying"**

In GitOps:
- You never deploy
- You only describe

That feels wrong at first.

Your brain asks: "If I didn't deploy it… who did?"

Answer: **The cluster deployed itself.**

That sentence is the key.

### Step 4: New Mental Model (This Is the Click)

Think of EKS as a thermostat, not a server.

- You don't turn the heater on and off manually.
- You say: "I want 22°C"

Then:
- Thermostat checks temperature
- Turns heater on/off automatically
- Keeps correcting forever

You don't "deploy heat". You declare a desired state.

### Step 5: Translate That Metaphor Exactly

| Thermostat World | GitOps World |
| --- | --- |
| Desired temperature | Git repo |
| Current temperature | Running cluster |
| Thermostat | Argo CD |
| Heater | Kubernetes |
| You | Commit to Git |

You never touch the heater. You only change the number on the wall.

### Step 6: Why CI and Argo Are Split (This Matters)

Your confusion likely comes from this question: "Why doesn't CI just deploy?"

Because CI is episodic. Argo is continuous.

**CI:**
- Runs when code changes
- Then disappears

**Argo:**
- Runs forever
- Watches Git constantly
- Fixes drift

If someone manually deletes a pod:
- CI doesn't care
- Argo fixes it

That's the superpower.

### Step 7: One Concrete Story (No Abstraction)

Let's say:
- Git says: `replicas: 2`
- Someone logs into EKS and deletes a pod

**Without GitOps:**
- Pod stays deleted
- Prod is now wrong
- Nobody knows

**With GitOps:**
- Argo notices mismatch
- Creates pod again
- No human involved
- No CI involved
- Git became law, not suggestion.

### Step 8: Where the "Deployment" Actually Is

You are still subconsciously searching for this: "Where is the deploy command?"

Answer: **There is none.**

The commit is the deployment.

That's the inversion.

- Old world: `kubectl apply`
- GitOps world: `git commit`

That feels alien until it clicks.

### Step 9: Why Two Repos Exist (Another Intuition Block)

Ask yourself: "Why separate app repo and GitOps repo?"

Because:
- App repo answers: How do I build this?
- GitOps repo answers: What should be running?

Those are different questions. Conflating them causes chaos at scale.

### Step 10: The "Who Has Power" Question

This is the deepest intuition shift.

| System | Who Has Power |
| --- | --- |
| Manual deploy | Human |
| CI/CD push | CI |
| GitOps | Git |

Git is the boss.

Even Argo has no opinions — it just obeys Git.

### Step 11: If You Remember Only One Sentence

Here it is:

> **GitOps is not a deployment tool. It is a control system.**

Once you see it as control theory, not DevOps, everything snaps into place.

### Step 12: Why This Matches Your Background

You work with:
- Spark
- Distributed systems
- Schedulers
- Declarative APIs

You already accept:
- "Describe transformations, engine decides execution"
- "Declare schema, engine enforces it"

GitOps is the Spark of infrastructure.

You don't schedule tasks. You declare outcomes.

### Step 13: What We Should Do Next (Very Deliberately)

Next step is one tiny exercise, not more theory:

We will take ONE change (like changing replicas from 2 → 3) and trace exactly how the system reacts.

No CI. No Docker. No AWS.

Just cause → reaction.

That's where intuition locks in and stops leaking.

Once that clicks, code suddenly looks obvious instead of magical.

You're exactly where you should be in the learning curve.

---

## What Should You Learn to Implement All This?

Perfect question. This is the map, not another explanation.

Think of this as learning to fly a jet: you don't start with "press all buttons," you learn systems, in the right order, so your intuition grows instead of collapsing.

I'll give you a minimal learning stack — no fluff, no YouTube-binge nonsense — and I'll tell you why each layer exists and what "done" looks like.

### The North Star (Keep This in Mind)

You are learning to answer one sentence confidently:

> "I can describe what should be running, and the system will enforce it continuously."

Everything below serves that sentence.

### Layer 1 — Containers (The Artifact)

**What to learn:**
- What a container is (process + filesystem + isolation)
- Dockerfile basics
- Image immutability
- Tags vs digests

**Why this matters:**
GitOps doesn't deploy code. It deploys images. If images feel fuzzy, everything else will too.

**You're "done" when you can:**
- Explain why SSH into a container is a smell
- Build an image, change code, rebuild, see new behavior
- Understand why `latest` is dangerous

### Layer 2 — Kubernetes Fundamentals (The Executor)

**What to learn:**
Focus only on four objects first:
- Pod
- Deployment
- Service
- Namespace

Ignore everything else initially.

**Why this matters:**
Argo CD doesn't run apps. Kubernetes does. Argo only tells Kubernetes what to do.

**You're "done" when you can:**
- Explain what happens when a pod dies
- Change replicas and predict behavior
- Explain why deployments exist at all

### Layer 3 — Declarative Thinking (This Is the Mental Shift)

**What to learn:**
- Desired state vs current state
- Reconciliation loops
- Controllers

**Why this matters:**
This is the heart of GitOps.

**Imperative:** "Do X now"
**Declarative:** "X should always be true"

**You're "done" when you can:**
- Explain why Kubernetes keeps recreating pods
- Describe Kubernetes as a control loop, not an executor
- Stop asking "when does it run?" and start asking "what is true?"

This layer is philosophical, not technical.

### Layer 4 — Git as a Control Plane (The Leap)

**What to learn:**
- Git history as audit log
- Commits as events
- Branches as environments

**Why this matters:**
GitOps turns Git into:
- Source of truth
- Change log
- Rollback mechanism

Git is no longer "version control". It's infrastructure law.

**You're "done" when you can:**
- Roll back infra by reverting a commit
- Treat Git commits as operational events
- Feel uneasy about manual changes outside Git

### Layer 5 — CI (Artifact Factory, Not Deployer)

**What to learn:**
- CI pipelines conceptually
- Build → test → publish
- No cluster access

**Why this matters:**
CI answers only one question: "Can this be built into a runnable artifact?" Nothing else.

**You're "done" when you can:**
- Draw a CI pipeline without `kubectl`
- Explain why CI should not deploy to prod
- Separate build failure from deploy failure mentally

### Layer 6 — GitOps Controller (Argo CD / Flux)

**What to learn:**
- What Argo CD actually does
- Reconciliation
- Drift detection
- Sync vs self-heal

**Why this matters:**
This is the robot enforcing reality.

Argo CD is:
- Not CI
- Not Kubernetes
- Not a deploy tool
- It's a watcher + enforcer.

**You're "done" when you can:**
- Predict what happens if someone changes the cluster manually
- Explain why Argo runs continuously
- Debug "why didn't this deploy?" by looking at Git first

### Layer 7 — Environments & Promotion (Real-World Maturity)

**What to learn:**
- Dev / UAT / Prod separation
- Promotion via Git, not pipelines
- Image reuse across environments

**Why this matters:**
This is where GitOps stops being a toy.

Promotion is:
- Moving a commit forward
- Not rebuilding
- Not re-testing

**You're "done" when you can:**
- Promote prod without rebuilding images
- Explain why prod shouldn't build anything
- Describe releases as movement, not execution

### Layer 8 — Security Model (Quiet But Critical)

**What to learn:**
- IAM roles
- Least privilege
- CI identity vs runtime identity

**Why this matters:**
GitOps is secure by architecture, not by policy.

No one has prod credentials. Not even CI.

**You're "done" when you can:**
- Explain who is allowed to do what
- Describe blast radius for each identity
- Sleep during deployments

---

### What NOT to Learn (Yet)

Skip these until intuition solidifies:
- Helm charts
- Advanced networking
- Service mesh
- Canary deployments
- Custom controllers

Those are multipliers, not foundations.

---

### A Learning Order That Actually Works

**Week 1:**
- Docker basics
- Pod vs Deployment
- Kill pods and observe

**Week 2:**
- Desired state thinking
- Kubernetes controllers
- Git as source of truth

**Week 3:**
- CI builds images
- Argo CD watches Git
- Change YAML, watch cluster react

That's it. Three weeks. No rushing.

---

### One Sentence Checkpoint (Use This to Self-Test)

If you can say this without hesitation, you've got it:

> "I don't deploy software.
> I change Git, and the system corrects reality."

Once that sentence feels obvious, not clever, GitOps intuition is locked in.

From there, everything else is just engineering details.

---

## Docker Deep Dive: Step-by-Step Learning

### STEP 1 — Docker (What a Container Actually Is)

Forget the word "container" for a moment. It's overloaded and confusing.

**The Core Truth (Burn This In)**

A Docker container is just a process running with:
- Its own filesystem
- Its own dependencies
- Limited view of the host

That's it. No VM. No magic box. No mini-OS.

**Why Docker Exists (The Real Problem It Solved)**

Before Docker:
- "Works on my laptop"
- "Fails on server"
- Different Python versions
- Different libraries
- Different OS quirks

Docker says: "I will ship the environment along with the code."

So instead of saying: "Please install Python 3.11, Flask 2.x, libc version X…"

You say: "Run this image."

**Image vs Container (This Distinction Matters Later)**

This confusion kills intuition if not fixed early.

| Image | Container |
| --- | --- |
| Blueprint | Running instance of an image |
| Read-only | Mutable while running |
| Built once | Disposable |
| Stored in registry | Can die anytime |

**Analogy:**
- Image = class
- Container = object

**What's Inside an Image?**

An image contains:
- A filesystem snapshot
- Metadata (entrypoint, env vars)
- No running process

When you "run" it:
- Docker starts one process
- That process is the container
- If that process exits → container dies.

**Dockerfile (How Images Are Built)**

A Dockerfile is not a script. It's a recipe.

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY app.py .
RUN pip install flask
CMD ["python", "app.py"]
```

Read it literally:
- Start from a Python filesystem
- Set working directory
- Copy files
- Install dependencies
- Say which process to run

Each line creates a layer.

**Why Layers Matter (Intuition, Not Optimization)**

Layers allow:
- Reuse
- Caching
- Fast rebuilds

If only `app.py` changes:
- Docker reuses previous layers
- Only rebuilds the top

This is why Docker feels fast when used correctly.

**Containers Are Meant to Die**

This is critical for Kubernetes later.

A container:
- Is not a pet
- Is not patched
- Is not SSH'd into

If something breaks: Kill it. Rebuild it. Restart it.

This mindset is non-negotiable for GitOps.

**Tags vs Immutability (Subtle But Vital)**

Image tags like:
- `myapp:latest`
- `myapp:v1`

Tags are labels, not identities. Two different images can both be called `latest`.

Real identity = image digest (hash).

GitOps prefers:
- Immutable images
- Never mutating tags in prod

We'll come back to this later.

**One Mental Model to Keep Forever**

Think of Docker as:
> "A function that returns a runnable filesystem + process"

Kubernetes will later say:
> "Run 3 copies of this function, forever."

GitOps will say:
> "The function version must match Git."

**Visual Grounding (Just to Anchor It)**

Don't memorize the picture. Just notice: process at the center.

**What You Must Be Able to Say (Checkpoint)**

You should now be comfortable saying:
- A container is just a process
- Images are immutable blueprints
- Containers are disposable
- Rebuilding is cheaper than fixing

If any of those feel fuzzy, we stay here.

**What Comes Next (Do NOT Jump Ahead Yet)**

Next topic will be: Running containers and observing their lifecycle. That's where intuition hardens.

---

### Deep Dive: Image Components

Yes — this is exactly the right place to slow down and go deeper. If images feel solid, Kubernetes and GitOps stop feeling mystical.

Let's open the image and look inside, piece by piece, like a curious biologist.

**Docker Images — What They Really Contain**

A Docker image is not a VM and not a tarball of "everything". It is a stack of filesystem layers + metadata. That's the whole truth.

**The Three Core Components of an Image**

Every image has exactly three kinds of things in it:
1. Filesystem layers
2. Metadata
3. A default process definition

Let's examine each slowly.

#### 1. Filesystem Layers (The Body)

**What This Is**

A Docker image is a snapshot of a filesystem. Inside it you can have:
- OS libraries
- Language runtimes
- Your code
- Config files
- Certificates
- Static assets

When you `FROM python:3.11-slim`, you inherit:
- `/usr`, `/lib`, `/bin`
- Python interpreter
- System libc

You are standing on someone else's filesystem.

**Layers Are Immutable**

Each Dockerfile instruction that modifies the filesystem creates a new layer.

```dockerfile
FROM python:3.11-slim   # layer 1
COPY app.py /app       # layer 2
RUN pip install flask  # layer 3
```

Once built:
- Layer 2 can never change
- Layer 3 can never change

If you change `app.py`, Docker:
- Reuses layer 1
- Rebuilds layer 2 and above

This is why rebuilds are fast.

**What Belongs in Filesystem Layers**

You should put:
- Application binaries
- App source code
- Language runtime
- OS dependencies
- Build tools (sometimes)
- Static config templates

You should **not** put:
- Secrets
- Environment-specific values
- Runtime state
- Logs

Those are not part of the blueprint.

#### 2. Metadata (The Nervous System)

Images carry metadata that does not live in the filesystem.

Examples:
- Entrypoint
- CMD
- Exposed ports
- Environment variables (defaults)
- Working directory
- User

This metadata tells the runtime: "If you run this image, do this."

**ENTRYPOINT vs CMD (Intuition, Not Syntax)**

Think of it like this:
- ENTRYPOINT = what this image is
- CMD = default arguments

```dockerfile
ENTRYPOINT ["python"]
CMD ["app.py"]
```

Meaning: "This image is a Python process, and by default it runs app.py"

Kubernetes and Docker can override CMD. ENTRYPOINT is usually fixed.

**EXPOSE Is Documentation**

```dockerfile
EXPOSE 8080
```

This does nothing at runtime. It says: "This container expects traffic on this port." Kubernetes still needs a Service. Docker still needs `-p`.

#### 3. Default Process (The Soul)

A container exists only while its main process is alive.

```dockerfile
CMD ["python", "app.py"]
```

That process:
- PID 1 inside container
- If it exits → container dies
- No process manager unless you add one

This is why:
- One container = one main responsibility
- Sidecars exist in Kubernetes

**What Happens at Runtime (Important)**

When a container starts:
- Docker creates a writable layer on top
- Process starts
- Any writes go to the writable layer
- Container stops → writable layer disappears

This is why:
- Containers are ephemeral
- State must live elsewhere

**What NOT to Put in Images (Very Important)**

❌ **Secrets**
- API keys
- DB passwords
- Tokens

Reason: Images are shared, stored in registries, hard to rotate.

Use: Environment variables, Secrets manager, Kubernetes Secrets.

❌ **Environment-specific config**

Bad:
```dockerfile
ENV DB_HOST=prod-db
```

Good: Inject at runtime.

Reason: Same image should run in dev, uat, prod. GitOps relies on immutability.

❌ **Runtime data**
- Uploaded files
- Logs
- Caches

Containers die. State must survive them.

**What Absolutely SHOULD Go in Images**

This is your golden checklist:
- Application code
- Application dependencies
- Runtime (JVM, Python, Node)
- OS libs required to run
- Startup command

If it's needed to start the app, it belongs in the image. If it's needed to operate the app, it probably doesn't.

**Base Images (This Choice Matters Later)**

Types of base images:
- Full OS (ubuntu)
- Language slim images
- Distroless images
- Scratch (empty)

Tradeoffs:
- Smaller images = smaller attack surface
- Bigger images = easier debugging

For learning: `python:slim`, `node:slim`

For production: Move toward distroless later.

**One Powerful Mental Model**

Think of an image as: "A frozen hard drive + a sticky note saying 'run this'"

Kubernetes mounts that hard drive and runs the note. Nothing more.

**Visual Anchor (Keep It Grounded)**

**Checkpoint (Don't Skip This)**

You should now be able to explain without looking up:
- Why images are immutable
- Why secrets don't belong in images
- Why containers are disposable
- What CMD and ENTRYPOINT mean conceptually

If any of those feel shaky, we stay here.

Next topic (when you say so): Running containers, writable layers, and lifecycle. That's where you see these ideas in motion.

---

### Why Images Are Immutable?

This is a beautiful question, because it cuts straight to the philosophy of modern infrastructure.

The short answer is "because it makes everything else sane," but let's earn that answer properly.

I'm going to explain this in four layers, each deeper than the last. The last one is the real reason.

**Layer 1 — The Mechanical Reason (How Docker Actually Works)**

A Docker image is built as read-only layers. Each layer:
- Is a filesystem diff
- Is content-addressed (hashed)
- Cannot be changed once created

When Docker builds:
```dockerfile
RUN pip install flask
```

Docker says: "Here is a new layer whose contents are exactly the result of this command."

That layer is stored under a hash. If you change anything, the hash changes → new layer.

If Docker allowed mutation:
- Caches would break
- Layer sharing would break
- Hashes would lie

So at the storage level: **Immutability is not a policy. It's the design.**

**Layer 2 — The Reliability Reason (Humans Are Bad at Remembering)**

Let's imagine images were mutable.

You build `myapp:v1`. Someone later logs into a container, installs a patch, fixes a config, pushes the image again with same tag.

Now ask: What is `myapp:v1`? No one knows.

Two people pulling `myapp:v1` at different times get different software.

Immutability prevents this class of lies.

**Layer 3 — The Debugging Reason (Time Travel Must Be Possible)**

When prod breaks, you want to answer:
- What version was running?
- Can I reproduce it?
- Can I roll back exactly?

Immutable images guarantee: "If the digest is the same, the software is the same."

That makes:
- Rollbacks reliable
- Bugs reproducible
- Audits meaningful

Mutable artifacts destroy time travel.

**Layer 4 — The Control-Systems Reason (This Is the Deep One)**

GitOps, Kubernetes, and modern infra are control systems. They rely on one assumption:

> Desired state ≠ mutable reality

If artifacts could change:
- Git says "run image X"
- Image X silently changes
- Controller thinks everything is fine
- Reality drifts invisibly

Immutability gives the controller something stable to compare against.

Without it:
- Drift detection fails
- Reconciliation fails
- GitOps collapses

This is the real reason.

**The Analogy That Locks It In**

Imagine if Git commits were mutable. You commit code. Later someone edits the commit. Same hash. Different content. Git would be useless.

Docker images are commits. Containers are checkouts.

**Why Mutability Inside Containers Is Allowed**

You might ask: "But I can modify files inside a running container?"

Yes — but that change lives in the writable layer, which:
- Is not part of the image
- Is thrown away when container dies
- Is never reused

That's a sandbox, not mutation.

**Why Tags Feel Mutable (And Why That's Misleading)**

Tags like `latest`, `v1`, `prod` are pointers, not identities. The image itself (by digest) is immutable. The pointer can move.

This is why GitOps prefers:
- Immutable digests
- Or one-time tags (commit SHA)

**What Would Break If Images Were Mutable**

Let's be blunt:
- Caching breaks
- Rollbacks break
- Scaling breaks
- Debugging breaks
- Security breaks
- GitOps becomes impossible

**Immutability is not optional. It is the keystone.**

**The One Sentence to Remember**

> Images are immutable so that infrastructure can reason about reality.

Not for speed. Not for Docker. For truth.

Once you see that, Kubernetes and GitOps stop feeling like tools and start feeling like systems.

When you're ready, the natural next step is: running containers and watching what actually mutates and what doesn't — because that contrast seals this concept permanently.

---

### STEP 2 — Running Containers & Lifecycle

Good. Now we watch theory move.

This step is where immutability stops being an idea and becomes obvious.

**First Principle (Lock This In)**

When you run an image:
- Docker adds exactly one writable layer on top of immutable layers
- That writable layer:
  - Exists only while the container runs
  - Is unique per container
  - Is destroyed when the container dies

Nothing else changes. Ever.

**Mental Picture Before Commands**

Visualize this stack:
```
[ Writable layer ]   ← container-specific, temporary
------------------
[ Image layer 3 ]
[ Image layer 2 ]
[ Image layer 1 ]   ← immutable forever
```

If the container dies, the top layer vanishes. The image layers remain untouched.

**Let's Run Something Trivial**

```bash
docker run -it ubuntu:22.04 bash
```

What just happened:
- Docker pulled the ubuntu:22.04 image (if missing)
- Docker created a new writable layer
- Docker started bash as PID 1
- Container exists only while bash runs

**Now Mutate Reality (On Purpose)**

Inside the container:
```bash
touch hello.txt
echo "inside container" > hello.txt
ls
```

You created a file. Feels real. Looks real.

But ask: where does it live?

Answer: Only in the writable layer of this container.

**Kill the Container (Do Not Exit Politely)**

From another terminal:
```bash
docker ps
docker kill <container-id>
```

Now run a new container:
```bash
docker run -it ubuntu:22.04 bash
ls
```

`hello.txt` is gone.

Why?
- You never changed the image
- You only changed the container's writable layer
- That layer died with the container

This is the core lifecycle truth.

**Important Distinction (This Trips People)**

| Thing | Survives Container Death? |
| --- | --- |
| Image layers | ✅ Yes |
| Writable layer | ❌ No |
| Image tag | ✅ Yes |
| Runtime state | ❌ No |

Containers are events, not assets.

**Why This Matters for Orchestration**

Now imagine: 10 containers, auto-scaling, crashes, restarts.

If state lived inside containers:
- Data would vanish constantly
- Behavior would be unpredictable

So modern systems assume: **Containers will die. Frequently. Casually.**

And design around that.

**One Process Rule (Very Important)**

Run this:
```bash
docker run ubuntu:22.04
```

It exits immediately. Why? Because: No long-running process. Default command exits. Container dies.

This leads to the golden rule: **A container lives as long as its main process lives.**

No background magic.

**PID 1 Matters (Intuition for Later)**

Inside a container:
- The main process is PID 1
- It must handle signals correctly
- If it crashes → container dies

This is why:
- One container = one responsibility
- Process managers inside containers are discouraged
- Kubernetes expects this behavior.

**Why You Never "Fix" a Running Container**

Suppose you install a package, edit a file, fix a bug inside a running container.

That fix:
- Is invisible to the image
- Is lost on restart
- Cannot be reproduced

That's not fixing. That's hallucinating stability.

The correct fix is always: **Change the Dockerfile → rebuild → redeploy**

**Volumes (The Escape Hatch)**

You might ask: "How does data ever survive?"

Answer: Volumes.

Volumes live:
- Outside the container
- Mounted in at runtime

But notice: They are not part of the image. They break immutability intentionally.

We will revisit this with Kubernetes.

**Visual Grounding (Important Here)**

Focus on the disappearing top layer. That's the key.

**Checkpoint (Don't Skip)**

You should now be able to say confidently:
- Running a container does not modify the image
- All runtime changes are temporary
- Containers are disposable
- The main process defines container life

If this feels obvious, we're doing it right.

**Why This Step Matters for GitOps (Preview)**

GitOps assumes:
- Pods will die
- Nodes will die
- Containers will restart
- The system must always be able to recreate reality from declarations.

That only works if images are immutable and containers are disposable.

**Next Topic (When You Say So)**

Next, we move to: Kubernetes Pods & Deployments. That's where Docker stops being "local" and becomes a controlled swarm.

---

### STEP 3 — Kubernetes Pods & Deployments

Good. Now Docker stops being a toy on your laptop and becomes a unit inside a larger organism.

We're entering Kubernetes, but we'll do it gently and mechanically—no mysticism.

**First, Forget the Word "Kubernetes" for 2 Minutes.**

Think in terms of problems Docker cannot solve.

**The Problem Docker Cannot Solve**

Docker can:
- Run a container
- Restart it manually
- Map ports

Docker cannot:
- Keep containers alive forever
- Restart them automatically if a node dies
- Run multiple copies reliably
- Decide where to run them
- Heal failures without a human

That's where Kubernetes enters.

**Kubernetes in One Sentence (The Honest One)**

> Kubernetes is a control system that keeps containers in a desired state.

Not a deploy tool. Not a container runtime. A reconciler.

**The Smallest Kubernetes Unit: Pod**

This is crucial.

A Pod is:
- One or more containers
- Sharing: Network, IP, Volumes
- Scheduled together
- Lives and dies as one unit

Most pods contain one container.

**Why Pods Exist at All**

Why not just run containers?

Because sometimes you need:
- A helper container
- A sidecar (logging, proxy)
- Shared memory or files

Pod = logical host. Containers inside a pod are roommates, not neighbors.

**Pod Anatomy (Simple Version)**

A Pod contains:
- Container(s)
- Volumes
- Network identity
- Restart policy

But here's the key: **Pods are also disposable.**

Kubernetes is not trying to keep pods alive. It's trying to keep conditions true.

**Run This in Your Head**

You define: "I want 1 pod running nginx"

Kubernetes does:
- Creates a pod
- Pod runs
- Pod crashes
- Kubernetes creates a new pod

Not the same pod. A replacement. Pods are replaceable cattle.

**Why You Almost Never Create Pods Directly**

If pods are disposable, then this question arises: "Who recreates them?"

Answer: **Controllers**

The most important one is the **Deployment**.

**Deployment (This Is the Real Workhorse)**

A Deployment is a contract, not a container.

It says:
- How many pods should exist
- What image they should run
- How updates should happen

Example (conceptual):
```yaml
replicas: 3
image: myapp:v1
```

Meaning: **"At all times, there must be 3 pods running this image."**

That's it.

**Deployment Anatomy (Conceptual Only)**

A Deployment controls:
- ReplicaSet (internal detail)
- Which creates Pods
- Which run Containers

You almost never touch: ReplicaSets, Pods. You touch Deployments.

**The Reconciliation Loop (This Is the Heart)**

Kubernetes constantly does this:
```
observe current state
compare with desired state
take action
repeat forever
```

If:
- Pod dies → create new pod
- Node dies → move pod
- Image changes → roll pods

This loop never stops. That's why Kubernetes is not "run once".

**Scaling Is Not Magic Anymore**

If you change:
```yaml
replicas: 3 → replicas: 5
```

Kubernetes:
- Notices mismatch
- Creates 2 new pods
- Stops when condition is satisfied

No "scale command" needed. You changed truth. System corrected reality.

**Rolling Updates (Intuitive Version)**

When image changes:
- Kubernetes does not kill everything
- It replaces pods gradually
- Keeps service alive

This is why Deployments exist instead of raw Pods.

**Why Kubernetes Pairs Perfectly with Immutable Images**

Now connect dots:
- Pods die
- Containers restart
- Nodes disappear
- Everything is replaceable

So Kubernetes needs: **A stable artifact to recreate from.**

That artifact is: **The immutable image.**

If images were mutable:
- Recreated pods might behave differently
- Control loop would lie to itself

**Visual Grounding (Important Here)**

Focus on:
- Pods being replaced
- Deployment staying constant

**The Single Most Important Kubernetes Sentence**

Memorize this:

> **Kubernetes does not keep things running. It keeps things true.**

That sentence will carry you through GitOps later.

**Checkpoint (This Must Feel Solid)**

You should now be able to explain:
- Why Pods are disposable
- Why Deployments exist
- Why Kubernetes keeps recreating things
- Why desired state matters more than actions

If any of this still feels foggy, we stay here.

**What Comes Next**

Next step is: Services & networking — how traffic finds constantly-changing pods without chaos.

---

### STEP 4 — Services & Networking

Excellent. Now we solve the next mystery: If pods keep dying and being replaced… how does traffic ever find the app?

This is where Kubernetes stops feeling fragile and starts feeling clever.

**Pods Are Disposable. IPs Change. Containers Restart. Yet Users Hit One Stable Endpoint.**

That is not accidental. That is design.

**The Core Problem**

Imagine this reality:
- Pod A → IP 10.1.2.3
- Pod A dies
- Pod B replaces it → IP 10.9.8.7

If clients used pod IPs: Everything would break constantly.

So Kubernetes says: **Never talk to pods directly.** Pods are implementation details.

**The Kubernetes Solution: Service**

A Service is a stable virtual endpoint. It gives you:
- A fixed IP
- A fixed DNS name
- Automatic load balancing
- Pod discovery

Pods come and go. Service stays.

**What a Service Really Is (No Magic)**

A Service:
- Watches pod labels
- Maintains a dynamic list of pod IPs
- Routes traffic to healthy pods

Think of it as a living address book.

**Labels: The Glue Holding Everything Together**

Pods have labels:
```yaml
labels:
  app: myapp
```

A Service says:
```yaml
selector:
  app: myapp
```

Meaning: **"Send traffic to any pod with this label."**

That's it. No IPs. No hostnames. No hardcoding.

**Minimal Service Example**

```yaml
apiVersion: v1
kind: Service
metadata:
  name: myapp-service
spec:
  selector:
    app: myapp
  ports:
    - port: 80
      targetPort: 8080
```

Read it in English: "Create a stable endpoint called myapp-service. Forward port 80 to port 8080 of matching pods."

**What Happens When Pods Change**

This is crucial.
- Pod dies
- New pod appears
- Labels match
- Service updates automatically
- Traffic flows

No human. No restart. No config change.

This is continuous reconciliation again.

**DNS (Why Names Matter)**

Every Service gets DNS:
`myapp-service.my-namespace.svc.cluster.local`

Inside the cluster, apps talk using names, not IPs.

This enables:
- Pod replacement
- Scaling
- Zero-downtime updates

DNS becomes your contract.

**Types of Services (Intuition Only)**

We only need intuition for now.

| Type | Use Case |
| --- | --- |
| ClusterIP (default) | Internal-only, app-to-app traffic, most common |
| NodePort | Exposes service on every node, rare in production |
| LoadBalancer | Gets a cloud load balancer, used for external traffic |

For now: Everything starts with ClusterIP.

**Why Services Complete the Kubernetes Model**

Let's zoom out:
- Images are immutable
- Containers are disposable
- Pods are replaceable
- Deployments enforce count
- Services provide stable access

This is a full control system. Nothing is trusted to stay alive. Everything is replaceable.

**Visual Grounding (This One Really Helps)**

Notice: Pods changing, Service staying put. That contrast is the entire point.

**A Powerful Intuition to Lock In**

Think of it this way:
- Pods = employees
- Service = company phone number

Employees quit. The number never changes.

**Checkpoint (Important)**

You should now be able to explain:
- Why pod IPs don't matter
- How Services find pods
- Why labels are critical
- How Kubernetes hides churn

If this clicks, the rest of Kubernetes feels inevitable instead of confusing.

**Why This Matters for GitOps (Preview)**

GitOps will later say:
- "This Service must exist."
- "These Deployments must exist."

If someone deletes a Service:
- GitOps recreates it
- Traffic returns
- Reality corrected

Still no humans in the loop.

**Next Topic (When You Say So)**

Next step: Namespaces & environment isolation. This is where dev / uat / prod separation becomes mechanical, not procedural.