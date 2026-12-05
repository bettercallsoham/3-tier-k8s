{{- define "taskapp.fullname" -}}
{{- default .Release.Name .Values.fullnameOverride | trunc 48 | trimSuffix "-" -}}
{{- end -}}

{{- define "taskapp.nameFor" -}}
{{- printf "%s-%s" (include "taskapp.fullname" .root) .suffix | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{- define "taskapp.selectorLabels" -}}
app.kubernetes.io/name: {{ .root.Chart.Name }}
app.kubernetes.io/instance: {{ .root.Release.Name }}
app.kubernetes.io/component: {{ .component }}
{{- end -}}

{{- define "taskapp.labels" -}}
helm.sh/chart: {{ printf "%s-%s" .root.Chart.Name .root.Chart.Version | replace "+" "_" | quote }}
{{ include "taskapp.selectorLabels" . }}
app.kubernetes.io/version: {{ .root.Chart.AppVersion | quote }}
app.kubernetes.io/managed-by: {{ .root.Release.Service }}
{{- end -}}

{{- define "taskapp.dbSecretName" -}}
{{- if .Values.database.auth.existingSecret -}}
{{- .Values.database.auth.existingSecret -}}
{{- else -}}
{{- include "taskapp.nameFor" (dict "root" . "suffix" "db-secret") -}}
{{- end -}}
{{- end -}}

{{- define "taskapp.dbClaimName" -}}
{{- if .Values.database.persistence.existingClaim -}}
{{- .Values.database.persistence.existingClaim -}}
{{- else -}}
{{- include "taskapp.nameFor" (dict "root" . "suffix" "db-data") -}}
{{- end -}}
{{- end -}}
