pipeline {
    agent any

    options {
        skipDefaultCheckout(true)
        disableConcurrentBuilds()
        timestamps()
        buildDiscarder(logRotator(numToKeepStr: '20'))
    }

    parameters {
        booleanParam(name: 'PUBLISH_IMAGES', defaultValue: false, description: 'Push SHA-tagged images after tests and scans pass')
        booleanParam(name: 'DEPLOY_DEV', defaultValue: false, description: 'Deploy the pushed images to the development namespace')
        string(name: 'REGISTRY_HOST', defaultValue: 'docker.io', description: 'Registry hostname; use your ACR login server later')
        string(name: 'REGISTRY_NAMESPACE', defaultValue: '', description: 'Docker Hub username or registry namespace')
        string(name: 'SCAN_SEVERITIES', defaultValue: 'CRITICAL', description: 'Trivy severities that fail the build, for example HIGH,CRITICAL')
        string(name: 'DEPLOY_NAMESPACE', defaultValue: 'task-app-helm', description: 'Existing Kubernetes namespace with task-app-db Secret')
    }

    environment {
        CI = 'true'
        DOCKER_BUILDKIT = '1'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                script {
                    env.IMAGE_TAG = sh(script: 'git rev-parse HEAD', returnStdout: true).trim()
                    env.FRONTEND_IMAGE = "three-tier-app-frontend:${env.IMAGE_TAG}"
                    env.BACKEND_IMAGE = "three-tier-app-backend:${env.IMAGE_TAG}"
                    currentBuild.description = env.IMAGE_TAG.take(12)

                    if (!(params.SCAN_SEVERITIES ==~ /(?i)(UNKNOWN|LOW|MEDIUM|HIGH|CRITICAL)(,(UNKNOWN|LOW|MEDIUM|HIGH|CRITICAL))*/)) {
                        error('SCAN_SEVERITIES must be a comma-separated list of Trivy severities')
                    }
                    if (params.DEPLOY_DEV && !params.PUBLISH_IMAGES) {
                        error('DEPLOY_DEV requires PUBLISH_IMAGES')
                    }
                    if (params.PUBLISH_IMAGES) {
                        if (!(params.REGISTRY_HOST ==~ /[a-zA-Z0-9][a-zA-Z0-9.:-]*/)) {
                            error('Set a valid REGISTRY_HOST before publishing')
                        }
                        if (!(params.REGISTRY_NAMESPACE ==~ /[a-z0-9][a-z0-9._-]*/)) {
                            error('Set a valid REGISTRY_NAMESPACE before publishing')
                        }
                    }
                    if (params.DEPLOY_DEV && !(params.DEPLOY_NAMESPACE ==~ /[a-z0-9]([-a-z0-9]*[a-z0-9])?/)) {
                        error('Set a valid DEPLOY_NAMESPACE before deployment')
                    }
                    echo "Building Git commit ${env.IMAGE_TAG}"
                }
            }
        }

        stage('Code Validation') {
            steps {
                sh 'npm ci --no-audit --no-fund'
                sh 'mkdir -p reports'
                sh 'npx tsc --noEmit -p backend/tsconfig.json'
                sh 'npx tsc --noEmit -p frontend/tsconfig.json'
                sh 'npm run test --workspace backend -- --reporter=junit --outputFile=../reports/backend-junit.xml'
                sh 'npm run test --workspace frontend -- --reporter=junit --outputFile=../reports/frontend-junit.xml'
                sh 'npm run build'
            }
        }

        stage('Docker Build') {
            steps {
                sh 'docker build -f frontend/Dockerfile -t "$FRONTEND_IMAGE" .'
                sh 'docker build -f backend/Dockerfile -t "$BACKEND_IMAGE" .'
            }
        }

        stage('Image Security') {
            steps {
                sh '''
                    set -eu
                    trivy image --scanners vuln --format json --output reports/trivy-frontend.json "$FRONTEND_IMAGE"
                    trivy image --scanners vuln --format json --output reports/trivy-backend.json "$BACKEND_IMAGE"
                    trivy image --scanners vuln --severity "$SCAN_SEVERITIES" --exit-code 1 --format table --output reports/trivy-frontend-policy.txt "$FRONTEND_IMAGE"
                    trivy image --scanners vuln --severity "$SCAN_SEVERITIES" --exit-code 1 --format table --output reports/trivy-backend-policy.txt "$BACKEND_IMAGE"
                '''
            }
        }

        stage('Image Publishing') {
            when { expression { params.PUBLISH_IMAGES } }
            steps {
                withCredentials([usernamePassword(credentialsId: 'registry-credentials', usernameVariable: 'REGISTRY_USER', passwordVariable: 'REGISTRY_TOKEN')]) {
                    sh '''
                        set +x
                        set -eu
                        export DOCKER_CONFIG="$(mktemp -d)"
                        trap 'docker logout "$REGISTRY_HOST" >/dev/null 2>&1 || true; rm -rf "$DOCKER_CONFIG"' EXIT
                        printf '%s' "$REGISTRY_TOKEN" | docker login "$REGISTRY_HOST" --username "$REGISTRY_USER" --password-stdin
                        docker tag "$FRONTEND_IMAGE" "$REGISTRY_HOST/$REGISTRY_NAMESPACE/three-tier-app-frontend:$IMAGE_TAG"
                        docker tag "$BACKEND_IMAGE" "$REGISTRY_HOST/$REGISTRY_NAMESPACE/three-tier-app-backend:$IMAGE_TAG"
                        docker push "$REGISTRY_HOST/$REGISTRY_NAMESPACE/three-tier-app-frontend:$IMAGE_TAG"
                        docker push "$REGISTRY_HOST/$REGISTRY_NAMESPACE/three-tier-app-backend:$IMAGE_TAG"
                    '''
                }
            }
        }

        stage('Development Deployment') {
            when { expression { params.DEPLOY_DEV } }
            steps {
                withCredentials([file(credentialsId: 'kubeconfig-dev', variable: 'KUBE_CONFIG_FILE')]) {
                    sh '''
                        set -eu
                        export KUBECONFIG="$KUBE_CONFIG_FILE"
                        helm upgrade --install task-app charts/task-app \
                            --namespace "$DEPLOY_NAMESPACE" \
                            -f charts/task-app/values-dev.yaml \
                            --set-string "frontend.image.repository=$REGISTRY_HOST/$REGISTRY_NAMESPACE/three-tier-app-frontend" \
                            --set-string "frontend.image.tag=$IMAGE_TAG" \
                            --set-string "backend.image.repository=$REGISTRY_HOST/$REGISTRY_NAMESPACE/three-tier-app-backend" \
                            --set-string "backend.image.tag=$IMAGE_TAG" \
                            --set-string frontend.image.pullPolicy=Always \
                            --set-string backend.image.pullPolicy=Always \
                            --wait --timeout 5m
                        kubectl rollout status deployment/task-app-frontend -n "$DEPLOY_NAMESPACE" --timeout=180s
                        kubectl rollout status deployment/task-app-backend -n "$DEPLOY_NAMESPACE" --timeout=180s
                        kubectl get deployments,statefulsets,pvc -n "$DEPLOY_NAMESPACE"
                    '''
                }
            }
        }
    }

    post {
        always {
            script {
                if (fileExists('reports/backend-junit.xml') || fileExists('reports/frontend-junit.xml')) {
                    junit allowEmptyResults: true, testResults: 'reports/*-junit.xml'
                }
            }
            archiveArtifacts allowEmptyArchive: true, artifacts: 'reports/**', fingerprint: true
            echo "Pipeline result: ${currentBuild.currentResult}"
        }
        failure {
            echo 'Pipeline failed; inspect the failed stage and archived reports.'
        }
    }
}
