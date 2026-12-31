export function decide(ready: boolean, uid: string | null): "wait" | "go home" | "show" {
  if (!ready && uid === null) {
    return "wait";
  }
  if (ready && uid !== null) {
    return "show";
  }
  return "go home";
}
