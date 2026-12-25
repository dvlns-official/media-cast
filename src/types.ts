export interface JellyfinServerConfig {
  baseUrl: string; // e.g. http://192.168.1.50:8096 or Tailscale hostname
  apiKey: string;
  userId: string;
}

export interface JellyfinItem {
  Id: string;
  Name: string;
  Type: string; // "Movie" | "Series" | "Episode" | "Folder" | ...
  ProductionYear?: number;
  ImageTags?: { Primary?: string };
  RunTimeTicks?: number;
}

export interface CastableFile {
  name: string;
  uri: string;
  mimeType: string;
}
