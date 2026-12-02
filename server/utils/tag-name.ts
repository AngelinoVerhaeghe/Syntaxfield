// The "#" in front of a tag is added where the tag is shown, so it's never part of
// its name: "#laravel" and "laravel" both become "laravel".
export function cleanTagName(input: string) {
  return input.trim().replace(/^#+/, '').trim()
}
