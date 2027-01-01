import { readFileSync, appendFileSync } from 'node:fs';
import { getDeploymentChannel } from './deployment-channel.mjs';
import { deploymentScope } from './deployment-scope.mjs';

const { projectId } = JSON.parse(readFileSync('eas-project.json', 'utf8'));
const channel = getDeploymentChannel(
  process.env.EVENT_NAME,
  process.env.REF_NAME,
  process.env.REQUESTED_CHANNEL,
);
const changes = deploymentScope({
  name: process.env.EVENT_NAME,
  base: process.env.CHANGE_BASE_SHA,
  head: process.env.CHANGE_HEAD_SHA,
});
const reason = changes.skip
  ? changes.reason
  : process.env.IS_FORK === 'true'
    ? 'Fork PR: deployment skipped.'
    : !process.env.EXPO_TOKEN
      ? 'Deployment skipped: EXPO_TOKEN is not configured. All quality checks passed.'
      : !projectId
        ? 'Deployment skipped: run Link Expo project to create/link the EAS project.'
        : '';
if (process.env.GITHUB_OUTPUT)
  appendFileSync(
    process.env.GITHUB_OUTPUT,
    `enabled=${!reason}\nchannel=${channel}\n`,
  );
if (process.env.GITHUB_STEP_SUMMARY)
  appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    `${reason || `EAS channel: ${channel}`}\n`,
  );
console.log(reason || `Deployment configured for ${channel}.`);
