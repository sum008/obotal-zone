---
type: study-topic
area: Data Engineering
topic: "Pyspark modes"
source_url: "https://chatgpt.com/share/68a472b2-3420-800b-b43e-5f51ec849670"
source_status: "complete export"
tags:
  - data-engineering/study-note
  - data-engineering/05-apache-spark-and-pyspark
---

# Pyspark modes

**Source:** https://chatgpt.com/share/68a472b2-3420-800b-b43e-5f51ec849670

**Page title:** PySpark Modes Overview

---

### 1. Spark Modes

Spark can operate in different modes, allowing it to be tailored to various infrastructures and requirements. Here's a rundown of the main modes:

#### 1.1 Local Mode

Think of local mode as running Spark on your laptop. It's the simplest mode, where everything happens on a single machine, making it great for development, testing, or small data processing tasks.

**Characteristics:** Runs all Spark components (driver and executor) in the same JVM process.

**Use Case:** Small datasets, development, debugging.

**Example:** Running Spark on your laptop to experiment or test logic before deploying it on a larger cluster.

You can set this up by passing the master as "local" in your PySpark script or shell:

```python
from pyspark.sql import SparkSession

spark = SparkSession.builder.master("local").appName("LocalExample").getOrCreate()
```

Here, `master("local")` tells Spark to run in local mode, using all available cores. You can also limit the cores (e.g., `local[2]` would use two cores).

#### 1.2 Standalone Mode

Standalone mode means Spark runs on multiple machines but doesn't require an external resource manager (like YARN or Mesos). It's a simple setup that allows Spark to act as its own cluster manager.

**Characteristics:** Spark manages its resources, meaning you don't need a third-party resource manager.

**Use Case:** Small to medium-sized Spark clusters, when simplicity is preferred over integration with a big data ecosystem.

You would start up a Spark master process and Spark worker processes across multiple nodes. When you submit a job, it will connect to the master node, which manages the job distribution across workers.

**Example command:**

```bash
spark-submit --master spark://<master-ip>:7077 my_script.py
```

#### 1.3 Cluster Mode

In cluster mode, the entire Spark job runs on the cluster, meaning that the Spark driver (which coordinates the tasks) also runs on one of the cluster nodes. This is typically used in production because it lets Spark take full advantage of the cluster's resources.

**Characteristics:** The Spark driver runs on one of the cluster nodes, not on your local machine.

**Use Case:** Production jobs where it's important for Spark to manage resources and failover on the cluster.

An example of running in cluster mode might look like this if you're using YARN as a resource manager:

```bash
spark-submit --master yarn --deploy-mode cluster my_script.py
```

In this example:

- `--master yarn`: Specifies YARN as the resource manager.
- `--deploy-mode cluster`: Tells Spark to run in cluster mode, which means the driver will be deployed on the cluster, not locally.

#### 1.4 Client Mode

Client mode is like cluster mode, except the Spark driver runs on your local machine. It's particularly useful when you need interactive sessions (e.g., for development or data exploration) or if you're submitting a job from your computer.

**Characteristics:** The Spark driver runs on the local machine, while executors run on the cluster.

**Use Case:** Development, debugging, or interactive sessions on a larger cluster.

**Example command for running in client mode on YARN:**

```bash
spark-submit --master yarn --deploy-mode client my_script.py
```

In this case:

- `--deploy-mode client`: Indicates that the driver runs on the local machine.

#### Quick Comparison of Modes

| Mode | Description | Driver Location | Best For |
| --- | --- | --- | --- |
| Local | Single machine, useful for testing | Local machine | Development and debugging |
| Standalone | Spark manages its own cluster | Cluster | Small, independent Spark clusters |
| Cluster | Entire job (driver and executors) on the cluster | Cluster node | Production jobs in distributed setup |
| Client | Driver on local machine, executors on the cluster | Local machine | Interactive or development sessions |

---

### 2. Running PySpark Shell

The PySpark shell is an interactive way to work with Spark in Python, similar to how you'd use a Python REPL (Read-Eval-Print Loop). It's very handy for quick testing, data exploration, and development before writing full scripts.

To start a PySpark shell, simply type:

```bash
pyspark
```

This command starts an interactive Spark session where you can enter Spark commands line-by-line and get immediate feedback.

**Example Usage:**

```python
# Within the PySpark shell
df = spark.read.csv("data.csv", header=True, inferSchema=True)
df.show()
```

By default, the PySpark shell runs in local mode, but you can specify a master:

```bash
pyspark --master yarn
```

This would connect the PySpark shell to a YARN-managed cluster instead.

---

### 3. Submitting a PySpark Job (spark-submit)

In production or non-interactive settings, instead of using the interactive shell, you typically use `spark-submit` to run a PySpark job. This is useful for running scripts as batch jobs or deploying code that processes large datasets on the cluster.

**spark-submit command syntax:**

```bash
spark-submit --master <master-url> [options] <application-jar> [application-arguments]
```

Here's an example of running a job using spark-submit in standalone mode:

```bash
spark-submit --master spark://<master-ip>:7077 my_script.py
```

In a YARN cluster with specific memory requirements:

```bash
spark-submit --master yarn --deploy-mode cluster --executor-memory 4G my_script.py
```

`--executor-memory 4G` specifies that each executor should use 4GB of memory.

---

### 4. Putting It All Together: Example Scenario

Imagine you're working with a large dataset and want to analyze it with PySpark. During development, you might:

1. Start in local mode to experiment with data transformations and logic in a pyspark shell.
2. Once your code is ready, you could deploy it to a standalone Spark cluster to see how it performs with real data.
3. If it's a production job, you'd run it on YARN in cluster mode for optimal resource management and fault tolerance.

Each of these modes serves a different stage in the process, from local development to production deployment, making Spark flexible for various stages of data processing and different infrastructure setups.

---

### 5. Deep Dive: Cluster Mode Components

Cluster mode is typically used in production environments and large-scale deployments because it distributes work across a cluster of machines. In cluster mode, the Spark job (including the driver and executors) runs entirely on the cluster.

#### Core Components in Spark Cluster Mode

##### 5.1 Driver

Think of the driver as the "brain" of your Spark job. It's responsible for coordinating the tasks and tracking the progress of the job.

When you submit a job in cluster mode, the driver program is launched on one of the nodes in the cluster (it's not running on your local machine).

The driver program does a few key things:

- Translates your code into tasks and stages (groups of tasks that can be executed together).
- Distributes tasks to different executors in the cluster.
- Monitors the status of each task and handles any failures by retrying tasks if needed.
- The driver also keeps the main Spark session active and manages communication between the executors.

##### 5.2 Executors

Executors are worker processes that actually do the computation. Each executor:

- Stores a subset of the data (through a process called data partitioning).
- Executes tasks (portions of your Spark job) on its data partitions.
- Reports the results back to the driver.

Executors are distributed across multiple machines in the cluster, allowing the job to scale across large datasets by dividing the work.

Executors also have a block manager, a component that handles data caching and data exchange between executors if data needs to be shared or reshuffled.

##### 5.3 Cluster Manager

The cluster manager is the component responsible for managing resources and orchestrating the distribution of Spark jobs across the cluster.

Spark supports several types of cluster managers:

- **YARN (Yet Another Resource Negotiator)** - often used in Hadoop ecosystems.
- **Kubernetes** - container orchestration, which is gaining popularity.
- **Standalone** - Spark's built-in, simpler cluster manager.
- **Mesos** - another general-purpose cluster manager.

The cluster manager handles requests for resources (e.g., memory, CPU cores) from Spark and assigns resources to drivers and executors as requested.

#### How Spark Cluster Mode Works Step-by-Step

Let's go through a Spark job's life cycle when it's submitted in cluster mode.

**Job Submission:**

The process starts when you submit a job using spark-submit, specifying the cluster mode:

```bash
spark-submit --master yarn --deploy-mode cluster my_script.py
```

Here, `--deploy-mode cluster` tells Spark to run the driver on the cluster rather than on your local machine.

**Driver Allocation:**

The cluster manager (e.g., YARN) allocates a machine in the cluster to launch the driver.

The driver begins by interpreting the job: it reads your code, sets up a Spark session, and prepares to manage the job's execution.

**Creating RDDs and DAG:**

The driver converts your Spark code into RDDs (Resilient Distributed Datasets) or DataFrames, which represent distributed data.

Then, Spark constructs a DAG (Directed Acyclic Graph) of transformations. The DAG is a logical plan showing how data flows through various stages in the job.

The DAG is optimized by Spark to minimize data movement and compute resources.

**Breaking the Job into Stages and Tasks:**

The driver splits the job into stages, each containing multiple tasks that can be run in parallel.

Stages represent steps in the DAG that can be processed without any shuffle (data exchange between nodes).

Tasks are units of work that the executors will process on data partitions.

**Requesting Executors from the Cluster Manager:**

The driver requests resources from the cluster manager (e.g., YARN).

The cluster manager allocates executors on various worker nodes and connects them to the driver.

**Task Scheduling and Execution:**

The driver schedules tasks onto the executors.

Each executor runs multiple tasks on its assigned data partitions. For example, if you have a dataset with 100 partitions and 10 executors, each executor might be assigned 10 partitions to process.

Executors process their tasks and store intermediate results as needed.

**Shuffling:**

Shuffle operations involve moving data between nodes (e.g., for groupBy or join operations).

If a stage requires shuffling data (e.g., joining data between partitions), the Spark engine coordinates the exchange of intermediate data between executors.

The block manager in each executor manages this process, helping to cache or move data as needed.

**Collecting and Aggregating Results:**

Once each stage is complete, the driver gathers results from executors and coordinates the next stage.

This process continues until the entire job is complete.

**Job Completion and Resource Release:**

After the job completes, the driver notifies the cluster manager to release resources.

Executors shut down, freeing up memory and CPU for other jobs in the cluster.

#### Example Walkthrough

Let's say we have a PySpark script to calculate the average sales per product from a large dataset stored in a distributed file system (like HDFS).

**Submit the Job:**

```bash
spark-submit --master yarn --deploy-mode cluster calculate_sales.py
```

**Driver Allocation:**

YARN allocates a machine (Node 1) for the driver program. The driver starts by parsing `calculate_sales.py` and creating a Spark session.

**Data Transformation (DAG Creation):**

The driver loads the sales data, creates a DataFrame, and defines transformations to calculate averages.

The job's DAG is created with a plan to read the data, group by product, and compute the average.

**Splitting into Tasks:**

Spark divides the job into stages. The first stage reads and processes sales data, while a later stage groups by product to calculate averages.

**Request Executors:**

The driver requests 10 executors from YARN, which are allocated on various nodes across the cluster (Nodes 2 to 11).

Each executor connects to the driver and awaits task assignments.

**Task Execution:**

The driver assigns tasks to executors, each handling a subset of the data. For example, Executor 2 on Node 3 reads and processes data for Product IDs 1000-2000.

Each executor processes its task independently, performing calculations and storing intermediate results locally.

**Shuffle and Data Aggregation:**

After initial processing, the results are shuffled to align data by product ID for the averaging operation.

Executors exchange intermediate results as needed for groupBy operations to calculate averages.

**Result Collection:**

The final results are aggregated, and the driver collects the output, storing it in a file or a database as specified in `calculate_sales.py`.

**Completion and Cleanup:**

The driver finishes the job, notifies YARN, and releases resources.

Executors shut down, and the job is complete.

#### Advantages of Cluster Mode

- **Resource Efficiency:** By running on a cluster, Spark can handle massive datasets by leveraging distributed resources.
- **Fault Tolerance:** If a node fails, Spark can redistribute tasks to other nodes, ensuring job completion.
- **Scalability:** Spark scales with additional nodes, allowing it to process very large datasets by splitting tasks across executors.
- **Isolation:** Since the driver runs on a cluster node, not your local machine, it's isolated and suitable for production jobs without affecting the submitter's environment.

#### Summary Table of Key Components

| Component | Role | Runs On |
| --- | --- | --- |
| Driver | Coordinates and monitors tasks | Cluster node |
| Executors | Executes tasks on data partitions | Multiple nodes |
| Cluster Manager | Allocates resources | External or cluster |

---

### 6. Cluster Mode vs Standalone Mode

This is a common source of confusion because "cluster mode" and "standalone mode" are two different concepts that sometimes overlap.

#### 6.1 What "Cluster Mode" Means

Cluster mode (vs client mode) describes where the driver runs:

- **Client mode** → driver runs on the machine where you launched spark-submit.
- **Cluster mode** → driver runs inside the cluster (on a worker node allocated by the cluster manager).

It is about driver placement, not about which cluster manager you use.

#### 6.2 What "Standalone Mode" Means

Standalone mode refers to Spark's built-in cluster manager.

Instead of depending on YARN, Kubernetes, or Mesos, Spark can manage its own resources with a lightweight master/worker setup:

- A master node manages cluster resources.
- Workers (executors) run tasks on available cores.

So standalone mode is one type of cluster manager.

#### 6.3 Why Do We Need External Cluster Managers (like YARN) if Standalone Exists?

| Feature | Standalone Cluster Manager | YARN / Kubernetes |
| --- | --- | --- |
| Scope | Only manages Spark applications. | Manages multiple distributed apps (Hadoop MapReduce, Flink, Spark, etc.) together. |
| Resource Sharing | Simple — static allocation of CPU/memory. | Advanced — fair scheduling, queues, quotas, preemption. |
| Ecosystem Integration | Works only with Spark. | Deep integration with Hadoop ecosystem (HDFS, Hive, HBase), or containerized environments (K8s). |
| Multi-tenancy | Limited support. | Strong support for multi-tenancy, isolation, priority queues. |
| Production Use | Easier to set up, good for small/medium clusters. | Enterprise-grade, used in large-scale production clusters with hundreds/thousands of users. |
| Fault Tolerance | Basic recovery. | Stronger HA (high availability) and recovery features. |

In short:

- **Standalone:** lightweight, Spark-only, simple setup.
- **YARN/Kubernetes:** heavy-duty, multi-application resource managers, better suited for large shared clusters.

#### 6.4 Example Scenarios

**Standalone + Cluster mode:**

```bash
spark-submit --master spark://master:7077 --deploy-mode cluster app.py
```

Here: Spark uses its own cluster manager (Standalone), and the driver runs inside the cluster.

**YARN + Cluster mode:**

```bash
spark-submit --master yarn --deploy-mode cluster app.py
```

Here: Spark asks YARN to allocate resources, and the driver is launched inside the cluster by YARN.

**Bottom line:**

- **Standalone mode** = which cluster manager you're using (Spark's built-in).
- **Cluster mode** = where your driver runs (inside the cluster).

We need external managers like YARN/K8s when Spark must coexist with many other big data applications, handle multi-tenancy, or integrate into enterprise-scale environments.