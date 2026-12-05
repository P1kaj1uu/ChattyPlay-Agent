export default {
  tab: 'AI Short Film', title: 'AI Short Film', subtitle: 'Bring the story in your imagination to life.',
  prompt: 'Video description', placeholder: 'Describe the subject, setting and movement. For example: After the rain, a woman in a beige coat turns beneath a clear umbrella. Streetlights reflect in puddles as the camera slowly moves closer.',
  sound: 'Sound / dialogue (optional)', soundPlaceholder: 'For example: soft rain and footsteps in puddles. She quietly says, “You are finally here.”',
  aspect: 'Aspect ratio', portrait: 'Portrait', landscape: 'Landscape', duration: 'Duration', seconds: 'About {{count}} seconds',
  generate: 'Generate video', generating: 'Generating', cancel: 'Cancel', retry: 'Generate again', download: 'Download video',
  empty: 'Your video will appear here', waiting: 'Queued or generating…', waitingHint: 'Free generation may take a few minutes. Your video will appear automatically.',
  preview: 'Video preview', ready: 'Video ready', clear: 'Clear', promptShort: 'Use at least 4 characters to describe your scene.',
  free: 'AI Image Video · Free model', quota: 'Requires a AI Image Video API key; platform concurrency limits apply. Audio is not guaranteed.', source: 'API source',
  examples: 'Try', exampleNames: ['Rainy street', 'Sunset by the sea', 'Future city'],
  examplePrompts: [
    'After the rain, a woman in a beige coat turns beneath a transparent umbrella at a street corner. Warm streetlights reflect in puddles. The camera slowly moves closer from a medium shot. Realistic cinematic footage.',
    'A golden retriever runs through gentle waves on a beach at sunset. Golden sunlight glows across the water. A smooth tracking shot, warm natural light.',
    'A tram slowly travels along a neon-lit street in a futuristic city at night. Pedestrians cross the wet road. The camera gently pans right. Realistic cinematic footage.'
  ],
  errorTitle: 'This video could not be generated', keepResult: 'Your previous video has been kept.', session: 'Videos stay on this page only. Download to keep a copy.',
  errors: {
    MISSING_API_KEY: 'Configure VITE_AI_IMAGE_VIDEO_API_KEY on the server before generating.',
    INVALID_API_KEY: 'The AI Image Video API key is invalid or lacks permission. Check the server configuration.',
    PROVIDER_LIMIT: 'AI Image Video rate or concurrency limit reached. Please retry later.',
    PROVIDER_ERROR: 'AI Image Video request failed. Check your account or retry later.',
    GENERATION_FAILED: 'AI Image Video could not generate this video. Edit the description and retry.',
    GENERATION_TIMEOUT: 'Generation exceeded 15 minutes. Check the AI Image Video console before submitting again.',
    INVALID_INPUT: 'Enter a video description between 4 and 512 characters.',
    INVALID_MEDIA_RESPONSE: 'The API did not return a valid video. Please generate again.',
    NETWORK_ERROR: 'Connection failed. Check your network and retry.',
    DECODE_ERROR: 'Your browser cannot play this video. Download it and open it in a local player.'
  }
}
