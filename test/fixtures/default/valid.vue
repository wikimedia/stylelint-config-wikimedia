<!-- This file exists to prove that we can parse Vue files; no Vue-specific rules -->
<template>
</template>

<script>
</script>

<style>
	a {
		/* Off: @stylistic/max-line-length */
		content: 'hello this is a very silly, indeed ludicrously long line of text that would get set as the content block for something mostly to test out the line length';
	}

	/* Off: media-query-no-invalid */
	@media ( width = 100px ) {
		/* This comment is here to prevent no-empty-source errors */
	}

	/* Off: at-rule-descriptor-no-unknown */
	/* Off: at-rule-prelude-no-invalid */
	/* Off: string-no-newline */
	/* Off: comment-word-disallowed-list */
	/* Off: property-no-deprecated */
	/* Off: property-no-unknown */
	/* Off: declaration-property-value-no-unknown */
	/* Off: function-no-unknown */
	/* Off: media-feature-name-value-no-unknown */
	/* Off: value-no-invalid */
</style>
