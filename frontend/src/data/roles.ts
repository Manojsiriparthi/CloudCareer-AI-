import type { Role, RoadmapStage } from '@/types'

const foundations: RoadmapStage = {
  id: 'foundations', title: 'Foundations', outcome: 'You can administer a Linux server and explain how its traffic flows.',
  tasks: [
    { id: 'linux-basics', label: 'Practise Linux permissions, processes and systemd', hours: 12 },
    { id: 'networking-basics', label: 'Learn DNS, TCP, TLS and subnetting', hours: 10 },
    { id: 'git-scripting', label: 'Use Git daily and write Bash or Python scripts', hours: 12 },
  ],
}
const awsCore: RoadmapStage = {
  id: 'aws-core', title: 'AWS core services', outcome: 'You can design a secure, highly available web workload.',
  tasks: [
    { id: 'aws-iam-vpc', label: 'Build a VPC with public and private subnets, and least-privilege roles', hours: 14 },
    { id: 'aws-compute-storage', label: 'Run an app on EC2 or Lambda with S3 and a database', hours: 16 },
    { id: 'aws-cost', label: 'Set budgets and explain what your architecture costs', hours: 4 },
  ],
}
const iac: RoadmapStage = {
  id: 'iac', title: 'Infrastructure as code', outcome: 'You can recreate an environment from Git.',
  tasks: [
    { id: 'tf-modules', label: 'Write a reusable Terraform module with tests', hours: 14 },
    { id: 'tf-state', label: 'Run separate dev and prod with remote state and locking', hours: 6 },
  ],
}
const delivery: RoadmapStage = {
  id: 'delivery', title: 'Containers and delivery', outcome: 'You can ship a change safely without manual steps.',
  tasks: [
    { id: 'docker-image', label: 'Build a small, non-root container image', hours: 6 },
    { id: 'pipeline', label: 'Create a pipeline that tests, scans and deploys using OIDC', hours: 14 },
    { id: 'rollback', label: 'Practise a canary release and a rollback', hours: 6 },
  ],
}
const kubernetes: RoadmapStage = {
  id: 'kubernetes', title: 'Kubernetes', outcome: 'You can run and troubleshoot workloads on a cluster.',
  tasks: [
    { id: 'k8s-workloads', label: 'Deploy with probes, requests, limits and autoscaling', hours: 16 },
    { id: 'k8s-debug', label: 'Diagnose scheduling, networking and crash problems', hours: 12 },
  ],
}
const observability: RoadmapStage = {
  id: 'observability', title: 'Observability', outcome: 'You can find the cause of a problem from its signals.',
  tasks: [
    { id: 'metrics-logs', label: 'Instrument a service with metrics, logs and traces', hours: 12 },
    { id: 'alerts', label: 'Create alerts that map to user impact', hours: 6 },
  ],
}
const reliability: RoadmapStage = {
  id: 'reliability', title: 'Reliability engineering', outcome: 'You can set reliability targets and lead an incident.',
  tasks: [
    { id: 'slo', label: 'Define SLOs and an error budget policy', hours: 8 },
    { id: 'incident', label: 'Run a game day and write a blameless review', hours: 8 },
    { id: 'capacity', label: 'Load-test a service and plan its capacity', hours: 10 },
  ],
}
const platform: RoadmapStage = {
  id: 'platform-product', title: 'Platform as a product', outcome: 'Other teams can ship through a path you built.',
  tasks: [
    { id: 'golden-path', label: 'Create a self-service template for a new service', hours: 16 },
    { id: 'gitops', label: 'Manage clusters with GitOps and policy checks', hours: 14 },
  ],
}
const architecture: RoadmapStage = {
  id: 'architecture', title: 'Architecture and security', outcome: 'You can defend a design against the Well-Architected pillars.',
  tasks: [
    { id: 'multi-account', label: 'Design a multi-account setup with guardrails', hours: 12 },
    { id: 'dr', label: 'Plan and test backup and disaster recovery', hours: 10 },
  ],
}

export const roles: Role[] = [
  { id: 'cloud', title: 'AWS Cloud Engineer', description: 'Designs, builds and secures workloads on AWS.', stages: [foundations, awsCore, iac, architecture, observability] },
  { id: 'devops', title: 'DevOps Engineer', description: 'Automates how software is built, tested and released.', stages: [foundations, awsCore, iac, delivery, kubernetes, observability] },
  { id: 'platform', title: 'Platform Engineer', description: 'Builds the internal platform other engineers rely on.', stages: [foundations, awsCore, iac, delivery, kubernetes, platform] },
  { id: 'sre', title: 'Site Reliability Engineer', description: 'Keeps production reliable through engineering.', stages: [foundations, awsCore, iac, kubernetes, observability, reliability] },
]
