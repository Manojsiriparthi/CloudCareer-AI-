import type { InterviewQuestion } from '@/types'

/** Written for practice. None of these are reported as asked by a specific company. */
export const questions: InterviewQuestion[] = [
  {
    id: 'aws-sg-nacl', area: 'AWS', difficulty: 'Beginner',
    question: 'How do security groups differ from network ACLs?',
    answer: 'A security group is stateful, attaches to a network interface and only has allow rules. Replies to allowed traffic are permitted automatically. A network ACL is stateless, applies to a whole subnet and evaluates numbered allow and deny rules in order, so return traffic needs its own rule, usually covering ephemeral ports.',
    followUps: ['When would you reach for a network ACL?', 'Why might a connection time out instead of being refused?'],
  },
  {
    id: 'aws-private-egress', area: 'AWS', difficulty: 'Intermediate',
    question: 'Private instances need to reach S3. How do you connect them, and what does it cost?',
    answer: 'Use a gateway VPC endpoint for S3. It adds a route to the subnet route tables and has no hourly or data-processing charge. Sending the same traffic through a NAT gateway works but adds data-processing charges. An endpoint policy can restrict which buckets are reachable.',
    followUps: ['How does an interface endpoint differ?', 'What about buckets in another region?'],
  },
  {
    id: 'aws-role-assume', area: 'AWS', difficulty: 'Intermediate',
    question: 'A role has the right permissions, but AssumeRole fails with AccessDenied. What do you check?',
    answer: 'Check both sides. The role trust policy must allow the caller, and conditions such as external ID, source identity or MFA must match. In a cross-account call, the caller also needs sts:AssumeRole on the role ARN. Then look at service control policies and permissions boundaries on the caller. CloudTrail shows which identity made the call.',
    followUps: ['What is the confused deputy problem?', 'What does a permissions boundary limit?'],
  },
  {
    id: 'linux-disk-full', area: 'Linux', difficulty: 'Intermediate',
    question: 'df says the disk is full, but du finds little data. Why?',
    answer: 'Most often a process still holds a deleted file open, so the space is not released. Find it with lsof +L1, then restart the process or truncate the file through /proc. Files hidden under a mount point and reserved blocks can also explain the gap. If df shows free space but writes still fail, check inodes with df -i.',
    followUps: ['How would you prevent this with log rotation?', 'What uses up inodes?'],
  },
  {
    id: 'linux-load', area: 'Linux', difficulty: 'Intermediate',
    question: 'Load average is high but CPU use is low. What does that suggest?',
    answer: 'On Linux the load average includes tasks in uninterruptible sleep as well as runnable ones. High load with idle CPU usually means tasks are blocked on disk or network storage. Look for processes in state D, then check iostat for latency and the health of any NFS mounts.',
    followUps: ['Why can you not usually kill a process in state D?'],
  },
  {
    id: 'net-dns-tls', area: 'Networking', difficulty: 'Beginner',
    question: 'What happens between typing an HTTPS address and seeing the page?',
    answer: 'The browser resolves the name through caches and DNS, opens a connection to the address, and completes a TLS handshake that validates the certificate and agrees keys. It then sends the HTTP request, often to a CDN edge that serves from cache or forwards to a load balancer and application. With HTTP/3 the transport is QUIC over UDP rather than TCP.',
    followUps: ['Where would you look if only some users are affected?', 'What does SNI do?'],
  },
  {
    id: 'tf-drift', area: 'Terraform', difficulty: 'Intermediate',
    question: 'Someone changed a resource in the console. How do you handle the drift?',
    answer: 'Run a plan to see the difference and find out why the change was made. If it should stay, update the configuration until the plan is empty. If not, apply to restore the declared state. Then remove the cause by limiting console write access and running scheduled plans that report drift.',
    followUps: ['What does terraform plan -refresh-only do?', 'When is ignore_changes appropriate?'],
  },
  {
    id: 'tf-foreach', area: 'Terraform', difficulty: 'Intermediate',
    question: 'Why is for_each often safer than count?',
    answer: 'count addresses instances by index. Removing an item from the middle shifts later indexes and can change or recreate unrelated resources. for_each addresses instances by a stable key, so only the removed key is destroyed. count still suits a simple on or off switch. The keys for for_each must be known at plan time.',
    followUps: ['How do you move existing resources from count to for_each?'],
  },
  {
    id: 'docker-pid1', area: 'Containers', difficulty: 'Intermediate',
    question: 'Why does a container take ten seconds to stop?',
    answer: 'docker stop sends SIGTERM to process 1, then SIGKILL after a grace period, ten seconds by default for Linux containers. If process 1 is a shell that does not forward signals, or an app without a handler, it runs until it is killed. Use the exec form of ENTRYPOINT, handle SIGTERM in the app, or run a small init process.',
    followUps: ['How does this relate to terminationGracePeriodSeconds?'],
  },
  {
    id: 'k8s-pending', area: 'Kubernetes', difficulty: 'Beginner',
    question: 'A pod is stuck in Pending. How do you investigate?',
    answer: 'Pending usually means the pod has not been scheduled or its images are still being pulled. Run kubectl describe pod and read the events. Common causes are not enough CPU or memory for the requests, node selectors or affinity with no match, untolerated taints, and a persistent volume claim that is not bound.',
    followUps: ['Does the scheduler use requests or limits?', 'How does a cluster autoscaler react?'],
  },
  {
    id: 'k8s-probes', area: 'Kubernetes', difficulty: 'Intermediate',
    question: 'What is the difference between readiness, liveness and startup probes?',
    answer: 'A failed readiness probe removes the pod from Service endpoints without restarting it. A failed liveness probe restarts the container. A startup probe holds back the other two until a slow application has started. A liveness probe that checks a shared database is dangerous, because one database problem can restart every pod.',
    followUps: ['Design probes for an app that takes 90 seconds to start.'],
  },
  {
    id: 'cicd-rollback', area: 'CI/CD', difficulty: 'Intermediate',
    question: 'How would you design a deployment that is safe to roll back?',
    answer: 'Build one immutable artifact and promote it through environments. Release to a small share of traffic, compare error rate and latency with the current version, and stop automatically on regression. Keep database changes backward compatible by expanding the schema first and removing old columns in a later release, so the previous version still runs.',
    followUps: ['How do blue/green and canary differ?', 'What cannot be rolled back?'],
  },
  {
    id: 'cicd-jenkins-secrets', area: 'CI/CD', difficulty: 'Intermediate',
    question: 'How should a Jenkins pipeline get access to AWS?',
    answer: 'Use short-lived credentials. If the agents run on AWS, attach an instance or pod role. Otherwise use OIDC federation or assume a role for each job. Scope each role to one pipeline and environment. Avoid long-lived keys in the credentials store, and never echo secrets, because log masking is easy to bypass.',
    followUps: ['How do you isolate untrusted pull requests?'],
  },
  {
    id: 'obs-golden', area: 'Observability', difficulty: 'Beginner',
    question: 'What are the four golden signals, and which would you page on?',
    answer: 'Latency, traffic, errors and saturation. Page on what users feel, which is usually errors and latency measured against an SLO. Traffic gives context, and saturation is an early warning that often belongs in a ticket. Track the latency of failed requests separately, because fast errors can make averages look healthy.',
    followUps: ['Why use percentiles instead of averages?'],
  },
  {
    id: 'sre-budget', area: 'SRE', difficulty: 'Intermediate',
    question: 'What is an error budget, and what happens when it is spent?',
    answer: 'It is the unreliability an SLO allows: 100% minus the target, over a window. A 99.9% target over 30 days allows about 43 minutes of full downtime. When it is spent, the team follows an agreed policy, such as pausing risky releases and prioritising reliability work, until the service is back within target.',
    followUps: ['Who should own the policy?', 'Why not aim for 100%?'],
  },
  {
    id: 'sre-incident', area: 'SRE', difficulty: 'Advanced',
    question: 'Error rates jump to 30% right after a deployment. Walk through the first 15 minutes.',
    answer: 'Confirm the user impact and declare an incident with one person coordinating. Because the timing points at the release, roll back first and investigate later, unless the change cannot be reversed. Check whether the errors match the new version, a dependency or one zone. Post updates at fixed intervals, verify recovery in user-facing metrics, keep the logs and timeline, and hold a blameless review.',
    followUps: ['What if the rollback does not help?', 'What makes a good review action?'],
  },
]
