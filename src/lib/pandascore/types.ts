export type PandaTeam = {
  id?: number | null;
  name?: string | null;
  acronym?: string | null;
  image_url?: string | null;
};

export type PandaOpponent = {
  opponent?: PandaTeam | null;
  type?: string | null;
};

export type PandaMatch = {
  id: number;
  slug?: string | null;
  name?: string | null;
  status?: string | null;
  scheduled_at?: string | null;
  begin_at?: string | null;
  end_at?: string | null;
  original_scheduled_at?: string | null;
  rescheduled?: boolean | null;
  number_of_games?: number | null;
  winner_id?: number | null;
  winner?: PandaTeam | null;
  league?: { name?: string | null } | null;
  serie?: { name?: string | null } | null;
  tournament?: { name?: string | null } | null;
  opponents?: PandaOpponent[] | null;
};

export type NormalizedOpponent = {
  pandaOpponentId: number;
  pandaTeamId: number | null;
  name: string;
  acronym: string | null;
  imageUrl: string | null;
  side: number;
  rawJson: string;
};

export type NormalizedMatch = {
  pandaMatchId: number;
  slug: string | null;
  name: string | null;
  leagueName: string | null;
  serieName: string | null;
  tournamentName: string | null;
  status: string;
  scheduledAt: Date | null;
  beginAt: Date | null;
  endAt: Date | null;
  originalScheduledAt: Date | null;
  rescheduled: boolean;
  numberOfGames: number | null;
  winnerPandaTeamId: number | null;
  winnerName: string | null;
  rawJson: string;
  opponents: NormalizedOpponent[];
};

export type PandaResponse<T> = {
  data: T;
  meta: {
    rateLimitRemaining: number | null;
    currentPage: number | null;
    totalPages: number | null;
  };
};
