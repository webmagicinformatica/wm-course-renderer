# Product logos: sources and terms

Every file in this folder comes from the source named below: the vendors' own icon kits (AWS, Azure, Google Cloud),
the CNCF's official project artwork and, where no vendor kit file was found, Simple Icons (one-colour SVGs of
brand marks taken from each brand's own assets) and devicon (community-maintained SVGs of product logos).
Files are unmodified apart from scaling metadata (a missing `viewBox`) and, for Simple Icons marks, a fill:
the brand colour Simple Icons records, or black for marks whose real logo has several colours.
No logo here was drawn, traced, recoloured into a new design or AI-generated (owner, 22 Dec 2026).
Product names and logos are trademarks of their owners; they are shown only to identify the product a lesson teaches.

Rebuild: download the packages below, unzip each into `<dir>/<source id>/`, run `python3 -I tools/logos/build.py <dir>`.

## Sources

### AWS Architecture Icons (Icon-package_07312026) (`aws`, 121 files)

- Page: https://aws.amazon.com/architecture/icons/
- Download: https://d1.awsstatic.com/onedam/marketing-channels/website/public/shared/architecture-icon-release/Icon-package_07312026.5846e92413caa21490223536cc97f1269e44fa92.zip
- Terms: AWS provides these icons for customers and partners to use in architecture diagrams and technical/training content. Use unmodified (scaling only); follow the AWS Trademark Guidelines (https://aws.amazon.com/trademark-guidelines/).

### Azure Public Service Icons V25 (`azure`, 54 files)

- Page: https://learn.microsoft.com/en-us/azure/architecture/icons/
- Download: https://arch-center.azureedge.net/icons/Azure_Public_Service_Icons_V25.zip
- Terms: Microsoft permits these icons in architecture diagrams, training and documentation. Do not crop, flip, rotate, distort or change the icons (Microsoft Terms of Use and icon FAQ in the zip).

### Google Cloud official icons (core-products-icons.zip) (`gcp`, 16 files)

- Page: https://cloud.google.com/icons
- Download: https://services.google.com/fh/files/misc/core-products-icons.zip
- Terms: Google Cloud publishes these icons for architecture diagrams and content about Google Cloud. Use unmodified; follow Google's brand guidelines (https://about.google/brand-resource-center/).

### Google Cloud official icons (google-cloud-legacy-icons.zip, product icons) (`gcp-legacy`, 57 files)

- Page: https://cloud.google.com/icons
- Download: https://services.google.com/fh/files/misc/google-cloud-legacy-icons.zip
- Terms: Google Cloud publishes these icons for architecture diagrams and content about Google Cloud. Use unmodified; follow Google's brand guidelines (https://about.google/brand-resource-center/).

### CNCF artwork repository (projects/<name>/icon/color) (`cncf`, 62 files)

- Page: https://github.com/cncf/artwork
- Download: https://codeload.github.com/cncf/artwork/zip/refs/heads/main
- Terms: Official project logos published by the CNCF for use when referring to the projects. Use unmodified; follow the Linux Foundation trademark usage guidelines (https://www.linuxfoundation.org/legal/trademark-usage).

### Simple Icons 16.41.0 (npm package simple-icons) (`simple-icons`, 71 files)

- Page: https://simpleicons.org/
- Download: https://registry.npmjs.org/simple-icons/-/simple-icons-16.41.0.tgz
- Terms: The package is CC0-1.0. Each icon is the project's one-colour SVG of the brand's mark, taken from the brand's own assets (the manifest records the brand source and, where Simple Icons lists one, its guidelines); the mark remains its owner's trademark. Shown in the brand colour Simple Icons records, or in black for marks whose real logo has several colours.

### devicon 2.18.0 (npm package devicon), "original" colour versions (`devicon`, 49 files)

- Page: https://devicon.dev/
- Download: https://registry.npmjs.org/devicon/-/devicon-2.18.0.tgz
- Terms: The package is MIT-licensed. Its 'original' files are community-maintained SVG versions of each product's full-colour logo; each logo remains its owner's trademark. Used unmodified, only to refer to the product, where no vendor kit file was found.

## Files

| File | Product | Source | Source file |
|---|---|---|---|
| `aws.svg` | AWS | aws | `Architecture-Group-Icons_07312026/AWS-Cloud-logo_32.svg` |
| `aws-ec2.svg` | Amazon EC2 | aws | `Architecture-Service-Icons_07312026/Arch_Compute/64/Arch_Amazon-EC2_64.svg` |
| `aws-ec2-auto-scaling.svg` | Amazon EC2 Auto Scaling | aws | `Architecture-Service-Icons_07312026/Arch_Compute/64/Arch_Amazon-EC2-Auto-Scaling_64.svg` |
| `aws-s3.svg` | Amazon S3 | aws | `Architecture-Service-Icons_07312026/Arch_Storage/64/Arch_Amazon-Simple-Storage-Service_64.svg` |
| `aws-s3-glacier.svg` | Amazon S3 Glacier | aws | `Architecture-Service-Icons_07312026/Arch_Storage/64/Arch_Amazon-Simple-Storage-Service-Glacier_64.svg` |
| `aws-lambda.svg` | AWS Lambda | aws | `Architecture-Service-Icons_07312026/Arch_Compute/64/Arch_AWS-Lambda_64.svg` |
| `aws-iam.svg` | AWS IAM | aws | `Architecture-Service-Icons_07312026/Arch_Security-Identity/64/Arch_AWS-Identity-and-Access-Management_64.svg` |
| `aws-iam-identity-center.svg` | AWS IAM Identity Center | aws | `Architecture-Service-Icons_07312026/Arch_Security-Identity/64/Arch_AWS-IAM-Identity-Center_64.svg` |
| `aws-kms.svg` | AWS KMS | aws | `Architecture-Service-Icons_07312026/Arch_Security-Identity/64/Arch_AWS-Key-Management-Service_64.svg` |
| `aws-cloudtrail.svg` | AWS CloudTrail | aws | `Architecture-Service-Icons_07312026/Arch_Management-Tools/64/Arch_AWS-CloudTrail_64.svg` |
| `aws-cloudwatch.svg` | Amazon CloudWatch | aws | `Architecture-Service-Icons_07312026/Arch_Management-Tools/64/Arch_Amazon-CloudWatch_64.svg` |
| `aws-config.svg` | AWS Config | aws | `Architecture-Service-Icons_07312026/Arch_Management-Tools/64/Arch_AWS-Config_64.svg` |
| `aws-guardduty.svg` | Amazon GuardDuty | aws | `Architecture-Service-Icons_07312026/Arch_Security-Identity/64/Arch_Amazon-GuardDuty_64.svg` |
| `aws-security-hub.svg` | AWS Security Hub | aws | `Architecture-Service-Icons_07312026/Arch_Security-Identity/64/Arch_AWS-Security-Hub_64.svg` |
| `aws-macie.svg` | Amazon Macie | aws | `Architecture-Service-Icons_07312026/Arch_Security-Identity/64/Arch_Amazon-Macie_64.svg` |
| `aws-inspector.svg` | Amazon Inspector | aws | `Architecture-Service-Icons_07312026/Arch_Security-Identity/64/Arch_Amazon-Inspector_64.svg` |
| `aws-waf.svg` | AWS WAF | aws | `Architecture-Service-Icons_07312026/Arch_Security-Identity/64/Arch_AWS-WAF_64.svg` |
| `aws-shield.svg` | AWS Shield | aws | `Architecture-Service-Icons_07312026/Arch_Security-Identity/64/Arch_AWS-Shield_64.svg` |
| `aws-secrets-manager.svg` | AWS Secrets Manager | aws | `Architecture-Service-Icons_07312026/Arch_Security-Identity/64/Arch_AWS-Secrets-Manager_64.svg` |
| `aws-detective.svg` | Amazon Detective | aws | `Architecture-Service-Icons_07312026/Arch_Security-Identity/64/Arch_Amazon-Detective_64.svg` |
| `aws-organizations.svg` | AWS Organizations | aws | `Architecture-Service-Icons_07312026/Arch_Management-Tools/64/Arch_AWS-Organizations_64.svg` |
| `aws-control-tower.svg` | AWS Control Tower | aws | `Architecture-Service-Icons_07312026/Arch_Management-Tools/64/Arch_AWS-Control-Tower_64.svg` |
| `aws-firewall-manager.svg` | AWS Firewall Manager | aws | `Architecture-Service-Icons_07312026/Arch_Security-Identity/64/Arch_AWS-Firewall-Manager_64.svg` |
| `aws-network-firewall.svg` | AWS Network Firewall | aws | `Architecture-Service-Icons_07312026/Arch_Security-Identity/64/Arch_AWS-Network-Firewall_64.svg` |
| `aws-cognito.svg` | Amazon Cognito | aws | `Architecture-Service-Icons_07312026/Arch_Security-Identity/64/Arch_Amazon-Cognito_64.svg` |
| `aws-certificate-manager.svg` | AWS Certificate Manager | aws | `Architecture-Service-Icons_07312026/Arch_Security-Identity/64/Arch_AWS-Certificate-Manager_64.svg` |
| `aws-private-ca.svg` | AWS Private CA | aws | `Architecture-Service-Icons_07312026/Arch_Security-Identity/64/Arch_AWS-Private-Certificate-Authority_64.svg` |
| `aws-cloudhsm.svg` | AWS CloudHSM | aws | `Architecture-Service-Icons_07312026/Arch_Security-Identity/64/Arch_AWS-CloudHSM_64.svg` |
| `aws-security-lake.svg` | Amazon Security Lake | aws | `Architecture-Service-Icons_07312026/Arch_Security-Identity/64/Arch_Amazon-Security-Lake_64.svg` |
| `aws-verified-permissions.svg` | Amazon Verified Permissions | aws | `Architecture-Service-Icons_07312026/Arch_Security-Identity/64/Arch_Amazon-Verified-Permissions_64.svg` |
| `aws-verified-access.svg` | AWS Verified Access | aws | `Architecture-Service-Icons_07312026/Arch_Networking-Content-Delivery/64/Arch_AWS-Verified-Access_64.svg` |
| `aws-ram.svg` | AWS Resource Access Manager | aws | `Architecture-Service-Icons_07312026/Arch_Security-Identity/64/Arch_AWS-Resource-Access-Manager_64.svg` |
| `aws-signer.svg` | AWS Signer | aws | `Architecture-Service-Icons_07312026/Arch_Security-Identity/64/Arch_AWS-Signer_64.svg` |
| `aws-audit-manager.svg` | AWS Audit Manager | aws | `Architecture-Service-Icons_07312026/Arch_Security-Identity/64/Arch_AWS-Audit-Manager_64.svg` |
| `aws-artifact.svg` | AWS Artifact | aws | `Architecture-Service-Icons_07312026/Arch_Security-Identity/64/Arch_AWS-Artifact_64.svg` |
| `aws-directory-service.svg` | AWS Directory Service | aws | `Architecture-Service-Icons_07312026/Arch_Security-Identity/64/Arch_AWS-Directory-Service_64.svg` |
| `aws-trusted-advisor.svg` | AWS Trusted Advisor | aws | `Architecture-Service-Icons_07312026/Arch_Management-Tools/64/Arch_AWS-Trusted-Advisor_64.svg` |
| `aws-vpc.svg` | Amazon VPC | aws | `Architecture-Service-Icons_07312026/Arch_Networking-Content-Delivery/64/Arch_Amazon-Virtual-Private-Cloud_64.svg` |
| `aws-transit-gateway.svg` | AWS Transit Gateway | aws | `Architecture-Service-Icons_07312026/Arch_Networking-Content-Delivery/64/Arch_AWS-Transit-Gateway_64.svg` |
| `aws-direct-connect.svg` | AWS Direct Connect | aws | `Architecture-Service-Icons_07312026/Arch_Networking-Content-Delivery/64/Arch_AWS-Direct-Connect_64.svg` |
| `aws-privatelink.svg` | AWS PrivateLink | aws | `Architecture-Service-Icons_07312026/Arch_Networking-Content-Delivery/64/Arch_AWS-PrivateLink_64.svg` |
| `aws-site-to-site-vpn.svg` | AWS Site-to-Site VPN | aws | `Architecture-Service-Icons_07312026/Arch_Networking-Content-Delivery/64/Arch_AWS-Site-to-Site-VPN_64.svg` |
| `aws-client-vpn.svg` | AWS Client VPN | aws | `Architecture-Service-Icons_07312026/Arch_Networking-Content-Delivery/64/Arch_AWS-Client-VPN_64.svg` |
| `aws-route-53.svg` | Amazon Route 53 | aws | `Architecture-Service-Icons_07312026/Arch_Networking-Content-Delivery/64/Arch_Amazon-Route-53_64.svg` |
| `aws-cloudfront.svg` | Amazon CloudFront | aws | `Architecture-Service-Icons_07312026/Arch_Networking-Content-Delivery/64/Arch_Amazon-CloudFront_64.svg` |
| `aws-global-accelerator.svg` | AWS Global Accelerator | aws | `Architecture-Service-Icons_07312026/Arch_Networking-Content-Delivery/64/Arch_AWS-Global-Accelerator_64.svg` |
| `aws-elb.svg` | Elastic Load Balancing | aws | `Architecture-Service-Icons_07312026/Arch_Networking-Content-Delivery/64/Arch_Elastic-Load-Balancing_64.svg` |
| `aws-api-gateway.svg` | Amazon API Gateway | aws | `Architecture-Service-Icons_07312026/Arch_Networking-Content-Delivery/64/Arch_Amazon-API-Gateway_64.svg` |
| `aws-rds.svg` | Amazon RDS | aws | `Architecture-Service-Icons_07312026/Arch_Databases/64/Arch_Amazon-RDS_64.svg` |
| `aws-aurora.svg` | Amazon Aurora | aws | `Architecture-Service-Icons_07312026/Arch_Databases/64/Arch_Amazon-Aurora_64.svg` |
| `aws-dynamodb.svg` | Amazon DynamoDB | aws | `Architecture-Service-Icons_07312026/Arch_Databases/64/Arch_Amazon-DynamoDB_64.svg` |
| `aws-elasticache.svg` | Amazon ElastiCache | aws | `Architecture-Service-Icons_07312026/Arch_Databases/64/Arch_Amazon-ElastiCache_64.svg` |
| `aws-redshift.svg` | Amazon Redshift | aws | `Architecture-Service-Icons_07312026/Arch_Analytics/64/Arch_Amazon-Redshift_64.svg` |
| `aws-athena.svg` | Amazon Athena | aws | `Architecture-Service-Icons_07312026/Arch_Analytics/64/Arch_Amazon-Athena_64.svg` |
| `aws-glue.svg` | AWS Glue | aws | `Architecture-Service-Icons_07312026/Arch_Analytics/64/Arch_AWS-Glue_64.svg` |
| `aws-kinesis.svg` | Amazon Kinesis | aws | `Architecture-Service-Icons_07312026/Arch_Analytics/64/Arch_Amazon-Kinesis_64.svg` |
| `aws-data-firehose.svg` | Amazon Data Firehose | aws | `Architecture-Service-Icons_07312026/Arch_Analytics/64/Arch_Amazon-Data-Firehose_64.svg` |
| `aws-opensearch.svg` | Amazon OpenSearch Service | aws | `Architecture-Service-Icons_07312026/Arch_Analytics/64/Arch_Amazon-OpenSearch-Service_64.svg` |
| `aws-emr.svg` | Amazon EMR | aws | `Architecture-Service-Icons_07312026/Arch_Analytics/64/Arch_Amazon-EMR_64.svg` |
| `aws-msk.svg` | Amazon MSK | aws | `Architecture-Service-Icons_07312026/Arch_Analytics/64/Arch_Amazon-Managed-Streaming-for-Apache-Kafka_64.svg` |
| `aws-lake-formation.svg` | AWS Lake Formation | aws | `Architecture-Service-Icons_07312026/Arch_Analytics/64/Arch_AWS-Lake-Formation_64.svg` |
| `aws-sqs.svg` | Amazon SQS | aws | `Architecture-Service-Icons_07312026/Arch_Application-Integration/64/Arch_Amazon-Simple-Queue-Service_64.svg` |
| `aws-sns.svg` | Amazon SNS | aws | `Architecture-Service-Icons_07312026/Arch_Application-Integration/64/Arch_Amazon-Simple-Notification-Service_64.svg` |
| `aws-ses.svg` | Amazon SES | aws | `Architecture-Service-Icons_07312026/Arch_Business-Applications/64/Arch_Amazon-Simple-Email-Service_64.svg` |
| `aws-eventbridge.svg` | Amazon EventBridge | aws | `Architecture-Service-Icons_07312026/Arch_Application-Integration/64/Arch_Amazon-EventBridge_64.svg` |
| `aws-step-functions.svg` | AWS Step Functions | aws | `Architecture-Service-Icons_07312026/Arch_Application-Integration/64/Arch_AWS-Step-Functions_64.svg` |
| `aws-ecs.svg` | Amazon ECS | aws | `Architecture-Service-Icons_07312026/Arch_Containers/64/Arch_Amazon-Elastic-Container-Service_64.svg` |
| `aws-eks.svg` | Amazon EKS | aws | `Architecture-Service-Icons_07312026/Arch_Containers/64/Arch_Amazon-Elastic-Kubernetes-Service_64.svg` |
| `aws-ecr.svg` | Amazon ECR | aws | `Architecture-Service-Icons_07312026/Arch_Containers/64/Arch_Amazon-Elastic-Container-Registry_64.svg` |
| `aws-fargate.svg` | AWS Fargate | aws | `Architecture-Service-Icons_07312026/Arch_Containers/64/Arch_AWS-Fargate_64.svg` |
| `aws-app-runner.svg` | AWS App Runner | aws | `Architecture-Service-Icons_07312026/Arch_Compute/64/Arch_AWS-App-Runner_64.svg` |
| `aws-batch.svg` | AWS Batch | aws | `Architecture-Service-Icons_07312026/Arch_Compute/64/Arch_AWS-Batch_64.svg` |
| `aws-elastic-beanstalk.svg` | AWS Elastic Beanstalk | aws | `Architecture-Service-Icons_07312026/Arch_Compute/64/Arch_AWS-Elastic-Beanstalk_64.svg` |
| `aws-lightsail.svg` | Amazon Lightsail | aws | `Architecture-Service-Icons_07312026/Arch_Compute/64/Arch_Amazon-Lightsail_64.svg` |
| `aws-ebs.svg` | Amazon EBS | aws | `Architecture-Service-Icons_07312026/Arch_Storage/64/Arch_Amazon-Elastic-Block-Store_64.svg` |
| `aws-efs.svg` | Amazon EFS | aws | `Architecture-Service-Icons_07312026/Arch_Storage/64/Arch_Amazon-EFS_64.svg` |
| `aws-fsx.svg` | Amazon FSx | aws | `Architecture-Service-Icons_07312026/Arch_Storage/64/Arch_Amazon-FSx_64.svg` |
| `aws-backup.svg` | AWS Backup | aws | `Architecture-Service-Icons_07312026/Arch_Storage/64/Arch_AWS-Backup_64.svg` |
| `aws-storage-gateway.svg` | AWS Storage Gateway | aws | `Architecture-Service-Icons_07312026/Arch_Storage/64/Arch_AWS-Storage-Gateway_64.svg` |
| `aws-datasync.svg` | AWS DataSync | aws | `Architecture-Service-Icons_07312026/Arch_Migration-Modernization/64/Arch_AWS-DataSync_64.svg` |
| `aws-cloudformation.svg` | AWS CloudFormation | aws | `Architecture-Service-Icons_07312026/Arch_Management-Tools/64/Arch_AWS-CloudFormation_64.svg` |
| `aws-cdk.svg` | AWS CDK | aws | `Architecture-Service-Icons_07312026/Arch_Developer-Tools/64/Arch_AWS-Cloud-Development-Kit_64.svg` |
| `aws-codepipeline.svg` | AWS CodePipeline | aws | `Architecture-Service-Icons_07312026/Arch_Developer-Tools/64/Arch_AWS-CodePipeline_64.svg` |
| `aws-codebuild.svg` | AWS CodeBuild | aws | `Architecture-Service-Icons_07312026/Arch_Developer-Tools/64/Arch_AWS-CodeBuild_64.svg` |
| `aws-codedeploy.svg` | AWS CodeDeploy | aws | `Architecture-Service-Icons_07312026/Arch_Developer-Tools/64/Arch_AWS-CodeDeploy_64.svg` |
| `aws-codecommit.svg` | AWS CodeCommit | aws | `Architecture-Service-Icons_07312026/Arch_Developer-Tools/64/Arch_AWS-CodeCommit_64.svg` |
| `aws-codeartifact.svg` | AWS CodeArtifact | aws | `Architecture-Service-Icons_07312026/Arch_Developer-Tools/64/Arch_AWS-CodeArtifact_64.svg` |
| `aws-cli.svg` | AWS CLI | aws | `Architecture-Service-Icons_07312026/Arch_Developer-Tools/64/Arch_AWS-Command-Line-Interface_64.svg` |
| `aws-cloudshell.svg` | AWS CloudShell | aws | `Architecture-Service-Icons_07312026/Arch_Developer-Tools/64/Arch_AWS-CloudShell_64.svg` |
| `aws-x-ray.svg` | AWS X-Ray | aws | `Architecture-Service-Icons_07312026/Arch_Developer-Tools/64/Arch_AWS-X-Ray_64.svg` |
| `aws-systems-manager.svg` | AWS Systems Manager | aws | `Architecture-Service-Icons_07312026/Arch_Management-Tools/64/Arch_AWS-Systems-Manager_64.svg` |
| `aws-management-console.svg` | AWS Management Console | aws | `Architecture-Service-Icons_07312026/Arch_Management-Tools/64/Arch_AWS-Management-Console_64.svg` |
| `aws-cost-explorer.svg` | AWS Cost Explorer | aws | `Architecture-Service-Icons_07312026/Arch_Cloud-Financial-Management/64/Arch_AWS-Cost-Explorer_64.svg` |
| `aws-budgets.svg` | AWS Budgets | aws | `Architecture-Service-Icons_07312026/Arch_Cloud-Financial-Management/64/Arch_AWS-Budgets_64.svg` |
| `aws-well-architected-tool.svg` | AWS Well-Architected Tool | aws | `Architecture-Service-Icons_07312026/Arch_Management-Tools/64/Arch_AWS-Well-Architected-Tool_64.svg` |
| `aws-managed-prometheus.svg` | Amazon Managed Service for Prometheus | aws | `Architecture-Service-Icons_07312026/Arch_Management-Tools/64/Arch_Amazon-Managed-Service-for-Prometheus_64.svg` |
| `aws-managed-grafana.svg` | Amazon Managed Grafana | aws | `Architecture-Service-Icons_07312026/Arch_Management-Tools/64/Arch_Amazon-Managed-Grafana_64.svg` |
| `aws-distro-for-opentelemetry.svg` | AWS Distro for OpenTelemetry | aws | `Architecture-Service-Icons_07312026/Arch_Management-Tools/64/Arch_AWS-Distro-for-OpenTelemetry_64.svg` |
| `aws-sagemaker.svg` | Amazon SageMaker | aws | `Architecture-Service-Icons_07312026/Arch_Artificial-Intelligence/64/Arch_Amazon-SageMaker-AI_64.svg` |
| `aws-bedrock.svg` | Amazon Bedrock | aws | `Architecture-Service-Icons_07312026/Arch_Artificial-Intelligence/64/Arch_Amazon-Bedrock_64.svg` |
| `aws-bedrock-agentcore.svg` | Amazon Bedrock AgentCore | aws | `Architecture-Service-Icons_07312026/Arch_Artificial-Intelligence/64/Arch_Amazon-Bedrock-AgentCore_64.svg` |
| `aws-amazon-q.svg` | Amazon Q | aws | `Architecture-Service-Icons_07312026/Arch_Artificial-Intelligence/64/Arch_Amazon-Q_64.svg` |
| `aws-nova.svg` | Amazon Nova | aws | `Architecture-Service-Icons_07312026/Arch_Artificial-Intelligence/64/Arch_Amazon-Nova_64.svg` |
| `aws-codewhisperer.svg` | Amazon CodeWhisperer | aws | `Architecture-Service-Icons_07312026/Arch_Artificial-Intelligence/64/Arch_Amazon-CodeWhisperer_64.svg` |
| `aws-comprehend.svg` | Amazon Comprehend | aws | `Architecture-Service-Icons_07312026/Arch_Artificial-Intelligence/64/Arch_Amazon-Comprehend_64.svg` |
| `aws-comprehend-medical.svg` | Amazon Comprehend Medical | aws | `Architecture-Service-Icons_07312026/Arch_Artificial-Intelligence/64/Arch_Amazon-Comprehend-Medical_64.svg` |
| `aws-rekognition.svg` | Amazon Rekognition | aws | `Architecture-Service-Icons_07312026/Arch_Artificial-Intelligence/64/Arch_Amazon-Rekognition_64.svg` |
| `aws-textract.svg` | Amazon Textract | aws | `Architecture-Service-Icons_07312026/Arch_Artificial-Intelligence/64/Arch_Amazon-Textract_64.svg` |
| `aws-polly.svg` | Amazon Polly | aws | `Architecture-Service-Icons_07312026/Arch_Artificial-Intelligence/64/Arch_Amazon-Polly_64.svg` |
| `aws-transcribe.svg` | Amazon Transcribe | aws | `Architecture-Service-Icons_07312026/Arch_Artificial-Intelligence/64/Arch_Amazon-Transcribe_64.svg` |
| `aws-translate.svg` | Amazon Translate | aws | `Architecture-Service-Icons_07312026/Arch_Artificial-Intelligence/64/Arch_Amazon-Translate_64.svg` |
| `aws-lex.svg` | Amazon Lex | aws | `Architecture-Service-Icons_07312026/Arch_Artificial-Intelligence/64/Arch_Amazon-Lex_64.svg` |
| `aws-kendra.svg` | Amazon Kendra | aws | `Architecture-Service-Icons_07312026/Arch_Artificial-Intelligence/64/Arch_Amazon-Kendra_64.svg` |
| `aws-personalize.svg` | Amazon Personalize | aws | `Architecture-Service-Icons_07312026/Arch_Artificial-Intelligence/64/Arch_Amazon-Personalize_64.svg` |
| `aws-forecast.svg` | Amazon Forecast | aws | `Architecture-Service-Icons_07312026/Arch_Artificial-Intelligence/64/Arch_Amazon-Forecast_64.svg` |
| `aws-fraud-detector.svg` | Amazon Fraud Detector | aws | `Architecture-Service-Icons_07312026/Arch_Artificial-Intelligence/64/Arch_Amazon-Fraud-Detector_64.svg` |
| `aws-a2i.svg` | Amazon Augmented AI | aws | `Architecture-Service-Icons_07312026/Arch_Artificial-Intelligence/64/Arch_Amazon-Augmented-AI-A2I_64.svg` |
| `aws-sagemaker-ground-truth.svg` | Amazon SageMaker Ground Truth | aws | `Architecture-Service-Icons_07312026/Arch_Artificial-Intelligence/64/Arch_Amazon-SageMaker-Ground-Truth_64.svg` |
| `aws-devops-guru.svg` | Amazon DevOps Guru | aws | `Architecture-Service-Icons_07312026/Arch_Artificial-Intelligence/64/Arch_Amazon-DevOps-Guru_64.svg` |
| `aws-codeguru.svg` | Amazon CodeGuru | aws | `Architecture-Service-Icons_07312026/Arch_Artificial-Intelligence/64/Arch_Amazon-CodeGuru_64.svg` |
| `aws-health-dashboard.svg` | AWS Health Dashboard | aws | `Architecture-Service-Icons_07312026/Arch_Management-Tools/64/Arch_AWS-Health-Dashboard_64.svg` |
| `azure.svg` | Microsoft Azure | devicon | `package/icons/azure/azure-original.svg` |
| `azure-vm.svg` | Azure Virtual Machines | azure | `Azure_Public_Service_Icons/Icons/compute/10021-icon-service-Virtual-Machine.svg` |
| `azure-vmss.svg` | Azure Virtual Machine Scale Sets | azure | `Azure_Public_Service_Icons/Icons/compute/10034-icon-service-VM-Scale-Sets.svg` |
| `azure-aks.svg` | Azure Kubernetes Service | azure | `Azure_Public_Service_Icons/Icons/containers/10023-icon-service-Kubernetes-Services.svg` |
| `azure-container-registry.svg` | Azure Container Registry | azure | `Azure_Public_Service_Icons/Icons/containers/10105-icon-service-Container-Registries.svg` |
| `azure-container-instances.svg` | Azure Container Instances | azure | `Azure_Public_Service_Icons/Icons/containers/10104-icon-service-Container-Instances.svg` |
| `azure-app-service.svg` | Azure App Service | azure | `Azure_Public_Service_Icons/Icons/web/10035-icon-service-App-Services.svg` |
| `azure-functions.svg` | Azure Functions | azure | `Azure_Public_Service_Icons/Icons/compute/10029-icon-service-Function-Apps.svg` |
| `azure-static-web-apps.svg` | Azure Static Web Apps | azure | `Azure_Public_Service_Icons/Icons/web/01007-icon-service-Static-Apps.svg` |
| `azure-storage.svg` | Azure Storage | azure | `Azure_Public_Service_Icons/Icons/storage/10086-icon-service-Storage-Accounts.svg` |
| `azure-key-vault.svg` | Azure Key Vault | azure | `Azure_Public_Service_Icons/Icons/security/10245-icon-service-Key-Vaults.svg` |
| `azure-cosmos-db.svg` | Azure Cosmos DB | azure | `Azure_Public_Service_Icons/Icons/databases/10121-icon-service-Azure-Cosmos-DB.svg` |
| `azure-sql-database.svg` | Azure SQL Database | azure | `Azure_Public_Service_Icons/Icons/databases/10130-icon-service-SQL-Database.svg` |
| `azure-monitor.svg` | Azure Monitor | azure | `Azure_Public_Service_Icons/Icons/management + governance/00001-icon-service-Monitor.svg` |
| `azure-log-analytics.svg` | Log Analytics | azure | `Azure_Public_Service_Icons/Icons/management + governance/00009-icon-service-Log-Analytics-Workspaces.svg` |
| `azure-application-insights.svg` | Application Insights | azure | `Azure_Public_Service_Icons/Icons/management + governance/00012-icon-service-Application-Insights.svg` |
| `azure-devops.svg` | Azure DevOps | azure | `Azure_Public_Service_Icons/Icons/devops/10261-icon-service-Azure-DevOps.svg` |
| `azure-virtual-network.svg` | Azure Virtual Network | azure | `Azure_Public_Service_Icons/Icons/networking/10061-icon-service-Virtual-Networks.svg` |
| `azure-nsg.svg` | Network security group | azure | `Azure_Public_Service_Icons/Icons/networking/10067-icon-service-Network-Security-Groups.svg` |
| `azure-load-balancer.svg` | Azure Load Balancer | azure | `Azure_Public_Service_Icons/Icons/networking/10062-icon-service-Load-Balancers.svg` |
| `azure-application-gateway.svg` | Azure Application Gateway | azure | `Azure_Public_Service_Icons/Icons/networking/10076-icon-service-Application-Gateways.svg` |
| `azure-front-door.svg` | Azure Front Door | azure | `Azure_Public_Service_Icons/Icons/networking/10073-icon-service-Front-Door-and-CDN-Profiles.svg` |
| `azure-bastion.svg` | Azure Bastion | azure | `Azure_Public_Service_Icons/Icons/networking/02422-icon-service-Bastions.svg` |
| `azure-expressroute.svg` | Azure ExpressRoute | azure | `Azure_Public_Service_Icons/Icons/networking/10079-icon-service-ExpressRoute-Circuits.svg` |
| `azure-dns.svg` | Azure DNS | azure | `Azure_Public_Service_Icons/Icons/networking/10064-icon-service-DNS-Zones.svg` |
| `azure-policy.svg` | Azure Policy | azure | `Azure_Public_Service_Icons/Icons/management + governance/10316-icon-service-Policy.svg` |
| `azure-resource-groups.svg` | Azure resource groups | azure | `Azure_Public_Service_Icons/Icons/general/10007-icon-service-Resource-Groups.svg` |
| `azure-management-groups.svg` | Azure management groups | azure | `Azure_Public_Service_Icons/Icons/general/10011-icon-service-Management-Groups.svg` |
| `azure-subscriptions.svg` | Azure subscriptions | azure | `Azure_Public_Service_Icons/Icons/general/10002-icon-service-Subscriptions.svg` |
| `azure-managed-identities.svg` | Managed identities | azure | `Azure_Public_Service_Icons/Icons/identity/10227-icon-service-Managed-Identities.svg` |
| `azure-defender-for-cloud.svg` | Microsoft Defender for Cloud | azure | `Azure_Public_Service_Icons/Icons/security/10241-icon-service-Microsoft-Defender-for-Cloud.svg` |
| `azure-sentinel.svg` | Microsoft Sentinel | azure | `Azure_Public_Service_Icons/Icons/security/10248-icon-service-Azure-Sentinel.svg` |
| `azure-openai.svg` | Azure OpenAI | azure | `Azure_Public_Service_Icons/Icons/ai + machine learning/03438-icon-service-Azure-OpenAI.svg` |
| `azure-ai-foundry.svg` | Azure AI Foundry | azure | `Azure_Public_Service_Icons/Icons/ai + machine learning/035746832-icon-service-AI-Foundry.svg` |
| `azure-machine-learning.svg` | Azure Machine Learning | azure | `Azure_Public_Service_Icons/Icons/ai + machine learning/10167-icon-service-Machine-Learning-Studio-Workspaces.svg` |
| `azure-cognitive-services.svg` | Azure AI services | azure | `Azure_Public_Service_Icons/Icons/ai + machine learning/10162-icon-service-Cognitive-Services.svg` |
| `azure-logic-apps.svg` | Azure Logic Apps | azure | `Azure_Public_Service_Icons/Icons/integration/02631-icon-service-Logic-Apps.svg` |
| `azure-service-bus.svg` | Azure Service Bus | azure | `Azure_Public_Service_Icons/Icons/integration/10836-icon-service-Azure-Service-Bus.svg` |
| `azure-event-hubs.svg` | Azure Event Hubs | azure | `Azure_Public_Service_Icons/Icons/iot/00039-icon-service-Event-Hubs.svg` |
| `azure-event-grid.svg` | Azure Event Grid | azure | `Azure_Public_Service_Icons/Icons/integration/10206-icon-service-Event-Grid-Topics.svg` |
| `azure-data-factory.svg` | Azure Data Factory | azure | `Azure_Public_Service_Icons/Icons/integration/10126-icon-service-Data-Factories.svg` |
| `azure-databricks.svg` | Azure Databricks | azure | `Azure_Public_Service_Icons/Icons/analytics/10787-icon-service-Azure-Databricks.svg` |
| `azure-synapse.svg` | Azure Synapse Analytics | azure | `Azure_Public_Service_Icons/Icons/analytics/00606-icon-service-Azure-Synapse-Analytics.svg` |
| `azure-cost-management.svg` | Microsoft Cost Management | azure | `Azure_Public_Service_Icons/Icons/management + governance/00004-icon-service-Cost-Management-and-Billing.svg` |
| `azure-advisor.svg` | Azure Advisor | azure | `Azure_Public_Service_Icons/Icons/management + governance/00003-icon-service-Advisor.svg` |
| `azure-arc.svg` | Azure Arc | azure | `Azure_Public_Service_Icons/Icons/management + governance/00756-icon-service-Azure-Arc.svg` |
| `azure-automation.svg` | Azure Automation | azure | `Azure_Public_Service_Icons/Icons/management + governance/00022-icon-service-Automation-Accounts.svg` |
| `azure-backup.svg` | Azure Backup | azure | `Azure_Public_Service_Icons/Icons/management + governance/00017-icon-service-Recovery-Services-Vaults.svg` |
| `azure-cloud-shell.svg` | Azure Cloud Shell | azure | `Azure_Public_Service_Icons/Icons/other/00559-icon-service-Azure-Cloud-Shell.svg` |
| `azure-api-management.svg` | Azure API Management | azure | `Azure_Public_Service_Icons/Icons/integration/10042-icon-service-API-Management-Services.svg` |
| `azure-mfa.svg` | Microsoft Entra multifactor authentication | azure | `Azure_Public_Service_Icons/Icons/identity/03256-icon-service-Multi-Factor-Authentication.svg` |
| `azure-entra-pim.svg` | Microsoft Entra Privileged Identity Management | azure | `Azure_Public_Service_Icons/Icons/identity/02251-icon-service-Entra-Privleged-Identity-Management.svg` |
| `azure-entra-id-protection.svg` | Microsoft Entra ID Protection | azure | `Azure_Public_Service_Icons/Icons/identity/10231-icon-service-Entra-ID-Protection.svg` |
| `azure-entra-domain-services.svg` | Microsoft Entra Domain Services | azure | `Azure_Public_Service_Icons/Icons/identity/10222-icon-service-Entra-Domain-Services.svg` |
| `azure-ad-b2c.svg` | Azure AD B2C | azure | `Azure_Public_Service_Icons/Icons/identity/10228-icon-service-Azure-AD-B2C.svg` |
| `gcp.svg` | Google Cloud | devicon | `package/icons/googlecloud/googlecloud-original.svg` |
| `gcp-compute-engine.svg` | Compute Engine | gcp | `Unique Icons/Compute Engine/SVG/ComputeEngine-512-color-rgb.svg` |
| `gcp-gke.svg` | Google Kubernetes Engine | gcp | `Unique Icons/GKE/SVG/GKE-512-color.svg` |
| `gcp-cloud-run.svg` | Cloud Run | gcp | `Unique Icons/Cloud Run/SVG/CloudRun-512-color-rgb.svg` |
| `gcp-cloud-storage.svg` | Cloud Storage | gcp | `Unique Icons/Cloud Storage/SVG/Cloud_Storage-512-color.svg` |
| `gcp-bigquery.svg` | BigQuery | gcp | `Unique Icons/BigQuery/SVG/BigQuery-512-color.svg` |
| `gcp-cloud-sql.svg` | Cloud SQL | gcp | `Unique Icons/Cloud SQL/SVG/CloudSQL-512-color.svg` |
| `gcp-spanner.svg` | Spanner | gcp | `Unique Icons/Cloud Spanner/SVG/CloudSpanner-512-color.svg` |
| `gcp-alloydb.svg` | AlloyDB | gcp | `Unique Icons/AlloyDB/SVG/AlloyDB-512-color.svg` |
| `gcp-vertex-ai.svg` | Vertex AI | gcp | `Unique Icons/Vertex AI/SVG/VertexAI-512-color.svg` |
| `gcp-looker.svg` | Looker | gcp | `Unique Icons/Looker/SVG/Looker-512-color.svg` |
| `gcp-apigee.svg` | Apigee | gcp | `Unique Icons/Apigee/SVG/Apigee-512-color-rgb.svg` |
| `gcp-anthos.svg` | Anthos | gcp | `Unique Icons/Anthos/SVG/Anthos-512-color.svg` |
| `gcp-security-command-center.svg` | Security Command Center | gcp | `Unique Icons/Security Command Center/SVG/SecurityCommandCenter-512-color.svg` |
| `gcp-security-operations.svg` | Google Security Operations | gcp | `Unique Icons/Security Operations/SVG/SecOps-512-color-rgb.svg` |
| `gcp-mandiant.svg` | Mandiant | gcp | `Unique Icons/Mandiant/SVG/Mandiant-512-color.svg` |
| `gcp-hyperdisk.svg` | Hyperdisk | gcp | `Unique Icons/Hyperdisk/SVG/Hyperdisk-512-color.svg` |
| `gcp-cloud-build.svg` | Cloud Build | gcp-legacy | `cloud_build/cloud_build.svg` |
| `gcp-artifact-registry.svg` | Artifact Registry | gcp-legacy | `artifact_registry/artifact_registry.svg` |
| `gcp-cloud-deploy.svg` | Cloud Deploy | gcp-legacy | `cloud_deploy/cloud_deploy.svg` |
| `gcp-cloud-functions.svg` | Cloud Functions | gcp-legacy | `cloud_functions/cloud_functions.svg` |
| `gcp-app-engine.svg` | App Engine | gcp-legacy | `app_engine/app_engine.svg` |
| `gcp-pubsub.svg` | Pub/Sub | gcp-legacy | `pubsub/pubsub.svg` |
| `gcp-cloud-monitoring.svg` | Cloud Monitoring | gcp-legacy | `cloud_monitoring/cloud_monitoring.svg` |
| `gcp-cloud-logging.svg` | Cloud Logging | gcp-legacy | `cloud_logging/cloud_logging.svg` |
| `gcp-cloud-trace.svg` | Cloud Trace | gcp-legacy | `trace/trace.svg` |
| `gcp-cloud-profiler.svg` | Cloud Profiler | gcp-legacy | `profiler/profiler.svg` |
| `gcp-error-reporting.svg` | Error Reporting | gcp-legacy | `error_reporting/error_reporting.svg` |
| `gcp-cloud-audit-logs.svg` | Cloud Audit Logs | gcp-legacy | `cloud_audit_logs/cloud_audit_logs.svg` |
| `gcp-cloud-armor.svg` | Cloud Armor | gcp-legacy | `cloud_armor/cloud_armor.svg` |
| `gcp-cloud-cdn.svg` | Cloud CDN | gcp-legacy | `cloud_cdn/cloud_cdn.svg` |
| `gcp-cloud-dns.svg` | Cloud DNS | gcp-legacy | `cloud_dns/cloud_dns.svg` |
| `gcp-cloud-load-balancing.svg` | Cloud Load Balancing | gcp-legacy | `cloud_load_balancing/cloud_load_balancing.svg` |
| `gcp-cloud-nat.svg` | Cloud NAT | gcp-legacy | `cloud_nat/cloud_nat.svg` |
| `gcp-cloud-vpn.svg` | Cloud VPN | gcp-legacy | `cloud_vpn/cloud_vpn.svg` |
| `gcp-cloud-interconnect.svg` | Cloud Interconnect | gcp-legacy | `cloud_interconnect/cloud_interconnect.svg` |
| `gcp-cloud-router.svg` | Cloud Router | gcp-legacy | `cloud_router/cloud_router.svg` |
| `gcp-vpc.svg` | Virtual Private Cloud (Google Cloud) | gcp-legacy | `virtual_private_cloud/virtual_private_cloud.svg` |
| `gcp-iam.svg` | Cloud IAM | gcp-legacy | `identity_and_access_management/identity_and_access_management.svg` |
| `gcp-identity-aware-proxy.svg` | Identity-Aware Proxy | gcp-legacy | `identity-aware_proxy/identity-aware_proxy.svg` |
| `gcp-identity-platform.svg` | Identity Platform | gcp-legacy | `identity_platform/identity_platform.svg` |
| `gcp-secret-manager.svg` | Secret Manager | gcp-legacy | `secret_manager/secret_manager.svg` |
| `gcp-cloud-kms.svg` | Cloud KMS | gcp-legacy | `key_management_service/key_management_service.svg` |
| `gcp-cloud-hsm.svg` | Cloud HSM | gcp-legacy | `cloud_hsm/cloud_hsm.svg` |
| `gcp-binary-authorization.svg` | Binary Authorization | gcp-legacy | `binary_authorization/binary_authorization.svg` |
| `gcp-sensitive-data-protection.svg` | Sensitive Data Protection | gcp-legacy | `data_loss_prevention_api/data_loss_prevention_api.svg` |
| `gcp-certificate-manager.svg` | Certificate Manager | gcp-legacy | `certificate_manager/certificate_manager.svg` |
| `gcp-dataflow.svg` | Dataflow | gcp-legacy | `dataflow/dataflow.svg` |
| `gcp-dataproc.svg` | Dataproc | gcp-legacy | `dataproc/dataproc.svg` |
| `gcp-bigtable.svg` | Bigtable | gcp-legacy | `bigtable/bigtable.svg` |
| `gcp-firestore.svg` | Firestore | gcp-legacy | `firestore/firestore.svg` |
| `gcp-memorystore.svg` | Memorystore | gcp-legacy | `memorystore/memorystore.svg` |
| `gcp-filestore.svg` | Filestore | gcp-legacy | `filestore/filestore.svg` |
| `gcp-cloud-scheduler.svg` | Cloud Scheduler | gcp-legacy | `cloud_scheduler/cloud_scheduler.svg` |
| `gcp-cloud-tasks.svg` | Cloud Tasks | gcp-legacy | `cloud_tasks/cloud_tasks.svg` |
| `gcp-workflows.svg` | Workflows (Google Cloud) | gcp-legacy | `workflows/workflows.svg` |
| `gcp-eventarc.svg` | Eventarc | gcp-legacy | `eventarc/eventarc.svg` |
| `gcp-cloud-composer.svg` | Cloud Composer | gcp-legacy | `cloud_composer/cloud_composer.svg` |
| `gcp-cloud-shell.svg` | Cloud Shell (Google Cloud) | gcp-legacy | `cloud_shell/cloud_shell.svg` |
| `gcp-cloud-code.svg` | Cloud Code | gcp-legacy | `cloud_code/cloud_code.svg` |
| `gcp-dialogflow.svg` | Dialogflow | gcp-legacy | `dialogflow/dialogflow.svg` |
| `gcp-document-ai.svg` | Document AI | gcp-legacy | `document_ai/document_ai.svg` |
| `gcp-container-registry.svg` | Container Registry | gcp-legacy | `container_registry/container_registry.svg` |
| `gcp-cloud-tpu.svg` | Cloud TPU | gcp-legacy | `cloud_tpu/cloud_tpu.svg` |
| `gcp-cloud-gpu.svg` | Cloud GPUs | gcp-legacy | `cloud_gpu/cloud_gpu.svg` |
| `gcp-network-intelligence-center.svg` | Network Intelligence Center | gcp-legacy | `network_intelligence_center/network_intelligence_center.svg` |
| `gcp-private-service-connect.svg` | Private Service Connect | gcp-legacy | `private_service_connect/private_service_connect.svg` |
| `gcp-config-management.svg` | Config Sync | gcp-legacy | `anthos_config_management/anthos_config_management.svg` |
| `gcp-service-mesh.svg` | Cloud Service Mesh | gcp-legacy | `anthos_service_mesh/anthos_service_mesh.svg` |
| `gcp-assured-workloads.svg` | Assured Workloads | gcp-legacy | `assured_workloads/assured_workloads.svg` |
| `gcp-beyondcorp.svg` | BeyondCorp | gcp-legacy | `beyondcorp/beyondcorp.svg` |
| `gcp-cloud-asset-inventory.svg` | Cloud Asset Inventory | gcp-legacy | `cloud_asset_inventory/cloud_asset_inventory.svg` |
| `gcp-policy-analyzer.svg` | Policy Analyzer | gcp-legacy | `policy_analyzer/policy_analyzer.svg` |
| `gcp-cloud-billing.svg` | Cloud Billing | gcp-legacy | `billing/billing.svg` |
| `gcp-gemini.svg` | Gemini | simple-icons | `package/icons/googlegemini.svg` |
| `kubernetes.svg` | Kubernetes | cncf | `artwork-main/projects/kubernetes/icon/color/kubernetes-icon-color.svg` |
| `helm.svg` | Helm | cncf | `artwork-main/projects/helm/icon/color/helm-icon-color.svg` |
| `prometheus.svg` | Prometheus | cncf | `artwork-main/projects/prometheus/icon/color/prometheus-icon-color.svg` |
| `argo.svg` | Argo | cncf | `artwork-main/projects/argo/icon/color/argo-icon-color.svg` |
| `opentelemetry.svg` | OpenTelemetry | cncf | `artwork-main/projects/opentelemetry/icon/color/opentelemetry-icon-color.svg` |
| `jaeger.svg` | Jaeger | cncf | `artwork-main/projects/jaeger/icon/color/jaeger-icon-color.svg` |
| `fluentd.svg` | Fluentd | cncf | `artwork-main/projects/fluentd/icon/color/fluentd-icon-color.svg` |
| `fluent-bit.svg` | Fluent Bit | cncf | `artwork-main/projects/fluentd/fluentbit/icon/fluentbit-icon-color.svg` |
| `envoy.svg` | Envoy | cncf | `artwork-main/projects/envoy/icon/color/envoy-icon-color.svg` |
| `istio.svg` | Istio | cncf | `artwork-main/projects/istio/icon/color/istio-icon-color.svg` |
| `linkerd.svg` | Linkerd | cncf | `artwork-main/projects/linkerd/icon/color/linkerd-icon-color.svg` |
| `containerd.svg` | containerd | cncf | `artwork-main/projects/containerd/icon/color/containerd-icon-color.svg` |
| `cri-o.svg` | CRI-O | cncf | `artwork-main/projects/crio/icon/color/crio-icon-color.svg` |
| `etcd.svg` | etcd | cncf | `artwork-main/projects/etcd/icon/color/etcd-icon-color.svg` |
| `coredns.svg` | CoreDNS | cncf | `artwork-main/projects/coredns/icon/color/coredns-icon-color.svg` |
| `harbor.svg` | Harbor | cncf | `artwork-main/projects/harbor/icon/color/harbor-icon-color.svg` |
| `flux.svg` | Flux | cncf | `artwork-main/projects/flux/icon/color/flux-icon-color.svg` |
| `falco.svg` | Falco | cncf | `artwork-main/projects/falco/icon/color/falco-icon-color.svg` |
| `cilium.svg` | Cilium | cncf | `artwork-main/projects/cilium/icon/color/cilium_icon-color.svg` |
| `keda.svg` | KEDA | cncf | `artwork-main/projects/keda/icon/color/keda-icon-color.svg` |
| `knative.svg` | Knative | cncf | `artwork-main/projects/knative/icon/color/knative-icon-color.svg` |
| `open-policy-agent.svg` | Open Policy Agent | cncf | `artwork-main/projects/open-policy-agent/icon/color/opa-icon-color.svg` |
| `kyverno.svg` | Kyverno | cncf | `artwork-main/projects/kyverno/icon/color/kyverno-icon-color.svg` |
| `cert-manager.svg` | cert-manager | cncf | `artwork-main/projects/cert-manager/icon/color/cert-manager-icon-color.svg` |
| `crossplane.svg` | Crossplane | cncf | `artwork-main/projects/crossplane/icon/color/crossplane-icon-color.svg` |
| `thanos.svg` | Thanos | cncf | `artwork-main/projects/thanos/icon/color/thanos-icon-color.svg` |
| `cloudevents.svg` | CloudEvents | cncf | `artwork-main/projects/cloudevents/icon/color/cloudevents-icon-color.svg` |
| `buildpacks.svg` | Cloud Native Buildpacks | cncf | `artwork-main/projects/buildpacks/icon/color/buildpacks-icon-color.svg` |
| `backstage.svg` | Backstage | cncf | `artwork-main/projects/backstage/icon/color/backstage-icon-color.svg` |
| `dapr.svg` | Dapr | cncf | `artwork-main/projects/dapr/icon/color/dapr-icon-color.svg` |
| `rook.svg` | Rook | cncf | `artwork-main/projects/rook/icon/color/rook-icon-color.svg` |
| `longhorn.svg` | Longhorn | cncf | `artwork-main/projects/longhorn/icon/color/longhorn-icon-color.svg` |
| `nats.svg` | NATS | cncf | `artwork-main/projects/nats/icon/color/nats-icon-color.svg` |
| `kubevirt.svg` | KubeVirt | cncf | `artwork-main/projects/kubevirt/icon/color/kubevirt-icon-color.svg` |
| `opentofu.svg` | OpenTofu | cncf | `artwork-main/projects/opentofu/icon/color/opentofu-icon-color.svg` |
| `podman.svg` | Podman | cncf | `artwork-main/projects/podman-container-tools/icon/color/podman-icon-color.svg` |
| `cni.svg` | CNI | cncf | `artwork-main/projects/cni/icon/color/cni-icon-color.svg` |
| `opencost.svg` | OpenCost | cncf | `artwork-main/projects/opencost/icon/color/Opencost_Icon_Color.svg` |
| `kubeflow.svg` | Kubeflow | cncf | `artwork-main/projects/kubeflow/icon/color/kubeflow-icon.svg` |
| `keycloak.svg` | Keycloak | cncf | `artwork-main/projects/keycloak/icon/color/keycloak-icon-color.svg` |
| `opengitops.svg` | OpenGitOps | cncf | `artwork-main/projects/opengitops/icon/color/opengitops-icon-color.svg` |
| `litmus.svg` | LitmusChaos | cncf | `artwork-main/projects/litmus/icon/color/litmus-icon-color.svg` |
| `chaos-mesh.svg` | Chaos Mesh | cncf | `artwork-main/projects/chaosmesh/icon/color/chaosmesh-icon-color.svg` |
| `kubescape.svg` | Kubescape | cncf | `artwork-main/projects/kubescape/icon/color/kubescape-icon-color.svg` |
| `notary.svg` | Notary | cncf | `artwork-main/projects/notary/icon/color/notary-project-icon-color.svg` |
| `spiffe.svg` | SPIFFE | cncf | `artwork-main/projects/spiffe/icon/color/spiffe-icon-color.svg` |
| `spire.svg` | SPIRE | cncf | `artwork-main/projects/spire/icon/color/spire-icon-color.svg` |
| `external-secrets.svg` | External Secrets Operator | cncf | `artwork-main/projects/external-secrets-operator/icon/color/eso-icon-color.svg` |
| `metallb.svg` | MetalLB | cncf | `artwork-main/projects/metallb/icon/color/metallb-icon-color.svg` |
| `kserve.svg` | KServe | cncf | `artwork-main/projects/kserve/icon/color/k-serve-icon-color.svg` |
| `k3s.svg` | K3s | cncf | `artwork-main/projects/k3s/icon/color/k3s-icon-color.svg` |
| `kubeedge.svg` | KubeEdge | cncf | `artwork-main/projects/kubeedge/icon/color/kubeedge-icon-color.svg` |
| `vitess.svg` | Vitess | cncf | `artwork-main/projects/vitess/icon/color/vitess-icon-color.svg` |
| `strimzi.svg` | Strimzi | cncf | `artwork-main/projects/strimzi/icon/color/strimzi-icon-color.svg` |
| `artifact-hub.svg` | Artifact Hub | cncf | `artwork-main/projects/artifacthub/icon/color/artifacthub-icon-color.svg` |
| `in-toto.svg` | in-toto | cncf | `artwork-main/projects/in-toto/icon/color/in-toto-icon-color.svg` |
| `perses.svg` | Perses | cncf | `artwork-main/projects/perses/icon/color/perses-icon-color.svg` |
| `operator-framework.svg` | Operator Framework | cncf | `artwork-main/projects/operatorframework/icon/color/operatorframework-icon-color.svg` |
| `tuf.svg` | The Update Framework | cncf | `artwork-main/projects/tuf/icon/color/tuf-icon-color.svg` |
| `telepresence.svg` | Telepresence | cncf | `artwork-main/projects/telepresence/icon/color/telepresence-icon-color.svg` |
| `cloud-custodian.svg` | Cloud Custodian | cncf | `artwork-main/projects/cloudcustodian/icon/color/cloudcustodian-icon-color.svg` |
| `cncf.svg` | CNCF | cncf | `artwork-main/other/cncf/icon/color/cncf-icon-color.svg` |
| `hashicorp.svg` | HashiCorp | simple-icons | `package/icons/hashicorp.svg` |
| `terraform.svg` | Terraform | simple-icons | `package/icons/terraform.svg` |
| `vault.svg` | Vault | simple-icons | `package/icons/vault.svg` |
| `consul.svg` | Consul | simple-icons | `package/icons/consul.svg` |
| `packer.svg` | Packer | simple-icons | `package/icons/packer.svg` |
| `nomad.svg` | Nomad | simple-icons | `package/icons/nomad.svg` |
| `vagrant.svg` | Vagrant | devicon | `package/icons/vagrant/vagrant-original.svg` |
| `github.svg` | GitHub | simple-icons | `package/icons/github.svg` |
| `github-actions.svg` | GitHub Actions | simple-icons | `package/icons/githubactions.svg` |
| `github-copilot.svg` | GitHub Copilot | simple-icons | `package/icons/githubcopilot.svg` |
| `github-codespaces.svg` | GitHub Codespaces | devicon | `package/icons/githubcodespaces/githubcodespaces-original.svg` |
| `dependabot.svg` | Dependabot | simple-icons | `package/icons/dependabot.svg` |
| `git.svg` | Git | devicon | `package/icons/git/git-original.svg` |
| `gitlab.svg` | GitLab | devicon | `package/icons/gitlab/gitlab-original.svg` |
| `bitbucket.svg` | Bitbucket | devicon | `package/icons/bitbucket/bitbucket-original.svg` |
| `jenkins.svg` | Jenkins | devicon | `package/icons/jenkins/jenkins-original.svg` |
| `circleci.svg` | CircleCI | simple-icons | `package/icons/circleci.svg` |
| `ansible.svg` | Ansible | devicon | `package/icons/ansible/ansible-original.svg` |
| `chef.svg` | Chef | simple-icons | `package/icons/chef.svg` |
| `puppet.svg` | Puppet | simple-icons | `package/icons/puppet.svg` |
| `pulumi.svg` | Pulumi | devicon | `package/icons/pulumi/pulumi-original.svg` |
| `sonarqube.svg` | SonarQube | devicon | `package/icons/sonarqube/sonarqube-original.svg` |
| `snyk.svg` | Snyk | simple-icons | `package/icons/snyk.svg` |
| `trivy.svg` | Trivy | simple-icons | `package/icons/trivy.svg` |
| `docker.svg` | Docker | devicon | `package/icons/docker/docker-original.svg` |
| `jira.svg` | Jira | devicon | `package/icons/jira/jira-original.svg` |
| `confluence.svg` | Confluence | devicon | `package/icons/confluence/confluence-original.svg` |
| `cloudflare.svg` | Cloudflare | simple-icons | `package/icons/cloudflare.svg` |
| `linux.svg` | Linux | devicon | `package/icons/linux/linux-original.svg` |
| `ubuntu.svg` | Ubuntu | devicon | `package/icons/ubuntu/ubuntu-original.svg` |
| `red-hat.svg` | Red Hat | devicon | `package/icons/redhat/redhat-original.svg` |
| `debian.svg` | Debian | devicon | `package/icons/debian/debian-original.svg` |
| `fedora.svg` | Fedora | devicon | `package/icons/fedora/fedora-original.svg` |
| `centos.svg` | CentOS | devicon | `package/icons/centos/centos-original.svg` |
| `rocky-linux.svg` | Rocky Linux | devicon | `package/icons/rockylinux/rockylinux-original.svg` |
| `almalinux.svg` | AlmaLinux | devicon | `package/icons/almalinux/almalinux-original.svg` |
| `opensuse.svg` | openSUSE | devicon | `package/icons/opensuse/opensuse-original.svg` |
| `arch-linux.svg` | Arch Linux | devicon | `package/icons/archlinux/archlinux-original.svg` |
| `alpine-linux.svg` | Alpine Linux | simple-icons | `package/icons/alpinelinux.svg` |
| `kali-linux.svg` | Kali Linux | simple-icons | `package/icons/kalilinux.svg` |
| `bash.svg` | Bash | devicon | `package/icons/bash/bash-original.svg` |
| `gnu.svg` | GNU | simple-icons | `package/icons/gnu.svg` |
| `vim.svg` | Vim | devicon | `package/icons/vim/vim-original.svg` |
| `neovim.svg` | Neovim | devicon | `package/icons/neovim/neovim-original.svg` |
| `tmux.svg` | tmux | simple-icons | `package/icons/tmux.svg` |
| `zsh.svg` | Zsh | simple-icons | `package/icons/zsh.svg` |
| `nginx.svg` | NGINX | simple-icons | `package/icons/nginx.svg` |
| `apache-httpd.svg` | Apache HTTP Server | devicon | `package/icons/apache/apache-original.svg` |
| `lets-encrypt.svg` | Let's Encrypt | simple-icons | `package/icons/letsencrypt.svg` |
| `wireshark.svg` | Wireshark | simple-icons | `package/icons/wireshark.svg` |
| `python.svg` | Python | devicon | `package/icons/python/python-original.svg` |
| `javascript.svg` | JavaScript | devicon | `package/icons/javascript/javascript-original.svg` |
| `typescript.svg` | TypeScript | devicon | `package/icons/typescript/typescript-original.svg` |
| `nodejs.svg` | Node.js | devicon | `package/icons/nodejs/nodejs-original.svg` |
| `java.svg` | Java | devicon | `package/icons/java/java-original.svg` |
| `rust.svg` | Rust | devicon | `package/icons/rust/rust-original.svg` |
| `jupyter.svg` | Jupyter | devicon | `package/icons/jupyter/jupyter-original.svg` |
| `postgresql.svg` | PostgreSQL | devicon | `package/icons/postgresql/postgresql-original.svg` |
| `mysql.svg` | MySQL | devicon | `package/icons/mysql/mysql-original.svg` |
| `mongodb.svg` | MongoDB | devicon | `package/icons/mongodb/mongodb-original.svg` |
| `redis.svg` | Redis | devicon | `package/icons/redis/redis-original.svg` |
| `apache-kafka.svg` | Apache Kafka | simple-icons | `package/icons/apachekafka.svg` |
| `rabbitmq.svg` | RabbitMQ | simple-icons | `package/icons/rabbitmq.svg` |
| `grafana.svg` | Grafana | devicon | `package/icons/grafana/grafana-original.svg` |
| `elasticsearch.svg` | Elasticsearch | devicon | `package/icons/elasticsearch/elasticsearch-original.svg` |
| `kibana.svg` | Kibana | devicon | `package/icons/kibana/kibana-original.svg` |
| `logstash.svg` | Logstash | devicon | `package/icons/logstash/logstash-original.svg` |
| `datadog.svg` | Datadog | simple-icons | `package/icons/datadog.svg` |
| `graphql.svg` | GraphQL | simple-icons | `package/icons/graphql.svg` |
| `postman.svg` | Postman | simple-icons | `package/icons/postman.svg` |
| `swagger.svg` | Swagger | simple-icons | `package/icons/swagger.svg` |
| `openapi.svg` | OpenAPI | simple-icons | `package/icons/openapiinitiative.svg` |
| `pytest.svg` | pytest | devicon | `package/icons/pytest/pytest-original.svg` |
| `selenium.svg` | Selenium | simple-icons | `package/icons/selenium.svg` |
| `claude.svg` | Claude | simple-icons | `package/icons/claude.svg` |
| `anthropic.svg` | Anthropic | simple-icons | `package/icons/anthropic.svg` |
| `cursor.svg` | Cursor | simple-icons | `package/icons/cursor.svg` |
| `windsurf.svg` | Windsurf | simple-icons | `package/icons/windsurf.svg` |
| `cline.svg` | Cline | simple-icons | `package/icons/cline.svg` |
| `replit.svg` | Replit | simple-icons | `package/icons/replit.svg` |
| `v0.svg` | v0 | simple-icons | `package/icons/v0.svg` |
| `ollama.svg` | Ollama | simple-icons | `package/icons/ollama.svg` |
| `hugging-face.svg` | Hugging Face | devicon | `package/icons/huggingface/huggingface-original.svg` |
| `langchain.svg` | LangChain | simple-icons | `package/icons/langchain.svg` |
| `mistral-ai.svg` | Mistral AI | simple-icons | `package/icons/mistralai.svg` |
| `deepseek.svg` | DeepSeek | simple-icons | `package/icons/deepseek.svg` |
| `perplexity.svg` | Perplexity | simple-icons | `package/icons/perplexity.svg` |
| `qdrant.svg` | Qdrant | simple-icons | `package/icons/qdrant.svg` |
| `vscode.svg` | Visual Studio Code | devicon | `package/icons/vscode/vscode-original.svg` |
| `jetbrains.svg` | JetBrains | simple-icons | `package/icons/jetbrains.svg` |
| `anaconda.svg` | Anaconda | simple-icons | `package/icons/anaconda.svg` |
| `google-colab.svg` | Google Colab | devicon | `package/icons/googlecolab/googlecolab-original.svg` |
| `n8n.svg` | n8n | simple-icons | `package/icons/n8n.svg` |
| `make.svg` | Make | simple-icons | `package/icons/make.svg` |
| `slack.svg` | Slack | devicon | `package/icons/slack/slack-original.svg` |
| `gmail.svg` | Gmail | simple-icons | `package/icons/gmail.svg` |
| `google-sheets.svg` | Google Sheets | simple-icons | `package/icons/googlesheets.svg` |
| `google-drive.svg` | Google Drive | simple-icons | `package/icons/googledrive.svg` |
| `google-docs.svg` | Google Docs | simple-icons | `package/icons/googledocs.svg` |
| `google-calendar.svg` | Google Calendar | simple-icons | `package/icons/googlecalendar.svg` |
| `notion.svg` | Notion | simple-icons | `package/icons/notion.svg` |
| `airtable.svg` | Airtable | simple-icons | `package/icons/airtable.svg` |
| `telegram.svg` | Telegram | simple-icons | `package/icons/telegram.svg` |
| `discord.svg` | Discord | simple-icons | `package/icons/discord.svg` |
| `whatsapp.svg` | WhatsApp | simple-icons | `package/icons/whatsapp.svg` |
| `trello.svg` | Trello | simple-icons | `package/icons/trello.svg` |
| `hubspot.svg` | HubSpot | simple-icons | `package/icons/hubspot.svg` |
| `stripe.svg` | Stripe | simple-icons | `package/icons/stripe.svg` |
| `shopify.svg` | Shopify | simple-icons | `package/icons/shopify.svg` |
| `mailchimp.svg` | Mailchimp | simple-icons | `package/icons/mailchimp.svg` |
| `supabase.svg` | Supabase | simple-icons | `package/icons/supabase.svg` |
| `firebase.svg` | Firebase | devicon | `package/icons/firebase/firebase-original.svg` |
| `vercel.svg` | Vercel | simple-icons | `package/icons/vercel.svg` |
| `netlify.svg` | Netlify | simple-icons | `package/icons/netlify.svg` |
| `digitalocean.svg` | DigitalOcean | simple-icons | `package/icons/digitalocean.svg` |
| `npm.svg` | npm | simple-icons | `package/icons/npm.svg` |
| `pypi.svg` | PyPI | simple-icons | `package/icons/pypi.svg` |

## Not included (no official file found)

- Go, OpenSSL, Splunk, Zapier, gRPC, Dex, Cortex: left out on review: devicon's Go file is the Gopher mascot, not the Go logo; the others are wordmarks too small to read in a tile or names too close to ordinary words
- OpenAI / ChatGPT / Codex: not in Simple Icons or devicon (removed at the owner's request); OpenAI's brand page has no direct file download
- Microsoft Entra ID (the product icon itself): not in Azure Public Service Icons V25 (only Entra sub-features)
- Kustomize: no official logo file in the CNCF artwork or kubernetes-sigs sources checked
- Microsoft Teams, Outlook, Excel: removed from Simple Icons; not in devicon
- GitHub Advanced Security, CodeQL, GitHub Packages, GitHub Pages: no separate official mark in the sources checked
- systemd, OpenSSH, SELinux, firewalld: no official logo file in the sources checked
- HashiCorp Boundary, Waypoint, HCP: HashiCorp's brand site was rate-limited; not in Simple Icons or devicon
