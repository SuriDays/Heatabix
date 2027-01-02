#include "HeatabixRules.h"

FString FHeatabixGame::SuitName(int32 S)
{
	switch (S)
	{
	case 0: return TEXT("Spades");
	case 1: return TEXT("Clubs");
	case 2: return TEXT("Hearts");
	case 3: return TEXT("Diamonds");
	default: return TEXT("");
	}
}

FString FHeatabixGame::RankName(int32 R)
{
	switch (R)
	{
	case 0: return TEXT("Joker");
	case 1: return TEXT("A");
	case 11: return TEXT("J");
	case 12: return TEXT("Q");
	case 13: return TEXT("K");
	default: return FString::FromInt(R);
	}
}

FString FHxCard::Label() const
{
	if (IsJoker()) return TEXT("Joker");
	return FHeatabixGame::RankName(Rank) + TEXT(" of ") + FHeatabixGame::SuitName(Suit);
}

FString FHxCard::ShortLabel() const
{
	if (IsJoker()) return TEXT("JOKER");
	const TCHAR* S[] = { TEXT("S"), TEXT("C"), TEXT("H"), TEXT("D") };
	return FHeatabixGame::RankName(Rank) + TEXT(" ") + (Suit >= 0 && Suit < 4 ? FString(S[Suit]) : FString());
}

void FHeatabixGame::Say(const FString& S)
{
	Log.Insert(S, 0);
	if (Log.Num() > 40) Log.RemoveAt(Log.Num() - 1);
}

void FHeatabixGame::NewGame(const TArray<FString>& Names, int32 HumanIndex)
{
	Players.Empty(); Deck.Empty(); Pile.Empty(); Log.Empty();
	Cur = 0; Dir = 1; Heat = 0; CurSuit = -1; bFree = true; bDrew = false; Winner = -1; NextId = 0;
	for (int32 k = 0; k < 8; k++)
		for (int32 s = 0; s < 4; s++)
			for (int32 r = 1; r <= 13; r++)
			{
				FHxCard C; C.Rank = r; C.Suit = s; C.Id = NextId++; Deck.Add(C);
			}
	for (int32 j = 0; j < 16; j++) { FHxCard C; C.Rank = 0; C.Suit = -1; C.Id = NextId++; Deck.Add(C); }
	for (int32 i = Deck.Num() - 1; i > 0; i--) { const int32 J = FMath::RandRange(0, i); FHxCard T = Deck[i]; Deck[i] = Deck[J]; Deck[J] = T; }
	for (int32 i = 0; i < Names.Num(); i++)
	{
		FHxPlayer P; P.Name = Names[i]; P.bBot = (i != HumanIndex);
		for (int32 c = 0; c < 7; c++) P.Hand.Add(DrawOne());
		Players.Add(P);
	}
	Cur = FMath::RandRange(0, Players.Num() - 1);
	Say(Players[Cur].Name + TEXT(" starts. No card on the table yet: anything goes."));
}

FHxCard FHeatabixGame::DrawOne()
{
	if (Deck.Num() == 0 && Pile.Num() > 1)
	{
		FHxCard TopC = Pile.Last(); Pile.RemoveAt(Pile.Num() - 1);
		Deck = Pile; Pile.Empty(); Pile.Add(TopC);
		for (int32 i = Deck.Num() - 1; i > 0; i--) { const int32 J = FMath::RandRange(0, i); FHxCard T = Deck[i]; Deck[i] = Deck[J]; Deck[J] = T; }
		Say(TEXT("The maindeck is empty — the play deck is shuffled into a new maindeck."));
	}
	if (Deck.Num() == 0) { FHxCard C; C.Rank = 3; C.Suit = 0; C.Id = NextId++; return C; } // noodgeval
	FHxCard C = Deck.Last(); Deck.RemoveAt(Deck.Num() - 1);
	return C;
}

int32 FHeatabixGame::NextIdx(int32 From, int32 Steps) const
{
	const int32 N = Players.Num();
	return ((From + Dir * Steps) % N + N) % N;
}

bool FHeatabixGame::Legal(int32 Pi, const FHxCard& C) const
{
	if (Winner >= 0 || Pi != Cur) return false;
	if (Heat > 0) return C.IsHeat() || C.Rank == 1 || C.Rank == 8;
	const FHxCard* T = Top();
	if (!T || bFree) return true;
	if (C.IsJoker() || C.Rank == 11) return true;
	return C.Suit == CurSuit || C.Rank == T->Rank;
}

bool FHeatabixGame::HasLegal(int32 Pi) const
{
	for (const FHxCard& C : Players[Pi].Hand) if (Legal(Pi, C)) return true;
	return false;
}

bool FHeatabixGame::Play(int32 Pi, int32 HandIndex, int32 ChosenSuit)
{
	if (!Players.IsValidIndex(Pi) || !Players[Pi].Hand.IsValidIndex(HandIndex)) return false;
	const FHxCard C = Players[Pi].Hand[HandIndex];
	if (!Legal(Pi, C)) return false;
	FHxPlayer& P = Players[Pi];
	P.Hand.RemoveAt(HandIndex);
	Pile.Add(C);
	bFree = false;
	if (!C.IsJoker()) CurSuit = C.Suit;
	Say(P.Name + TEXT(" plays ") + C.Label() + TEXT("."));

	if (P.Hand.Num() == 0)
	{
		Winner = Pi;
		Say(P.Name + TEXT(" WINS!"));
		return true;
	}
	if (P.Hand.Num() == 1 && !P.bKnocked)
	{
		P.Hand.Add(DrawOne()); P.Hand.Add(DrawOne());
		Say(P.Name + TEXT(" forgot to knock on 1 card — takes 2 penalty cards."));
	}
	if (P.Hand.Num() > 1) P.bKnocked = false;

	int32 Steps = 1;
	if (C.IsHeat())
	{
		Heat += C.HeatValue();
		Say(FString::Printf(TEXT("HEAT! %d cards at stake."), Heat));
		if (C.IsJoker()) CurSuit = -1;
	}
	else if (C.Rank == 1)
	{
		Dir *= -1;
		Say(Heat > 0 ? FString::Printf(TEXT("Ace — time goes back, the Heat (%d) goes the other way."), Heat) : FString(TEXT("Ace — the rotation switches.")));
	}
	else if (C.Rank == 8)
	{
		Steps = 2;
		Say(Players[NextIdx(Pi)].Name + TEXT(" skips a turn."));
	}
	else if (C.Rank == 11)
	{
		CurSuit = (ChosenSuit >= 0 && ChosenSuit < 4) ? ChosenSuit : BestSuitFor(Pi);
		Say(TEXT("New suit: ") + SuitName(CurSuit) + TEXT("."));
	}
	else if ((C.Rank == 7 || C.Rank == 13) && Heat == 0)
	{
		Say(P.Name + TEXT(" plays once more."));
		bDrew = false;
		return true; // zelfde speler
	}
	if (C.IsJoker() && Heat == 0) bFree = true;
	EndTurn(Pi, Steps);
	return true;
}

void FHeatabixGame::DrawOrTakeHeat(int32 Pi)
{
	if (Winner >= 0 || Pi != Cur) return;
	FHxPlayer& P = Players[Pi];
	if (Heat > 0)
	{
		for (int32 i = 0; i < Heat; i++) P.Hand.Add(DrawOne());
		Say(FString::Printf(TEXT("%s: «Can't play» — takes the Heat: %d cards."), *P.Name, Heat));
		Heat = 0; bFree = true; P.bKnocked = false;
		EndTurn(Pi, 1);
		return;
	}
	if (bDrew) { Pass(Pi); return; }
	P.Hand.Add(DrawOne()); P.bKnocked = false; bDrew = true;
	Say(P.Name + TEXT(" takes an Extra Card."));
	if (!HasLegal(Pi)) Pass(Pi);
}

void FHeatabixGame::Pass(int32 Pi)
{
	if (Winner >= 0 || Pi != Cur) return;
	EndTurn(Pi, 1);
}

void FHeatabixGame::Knock(int32 Pi)
{
	if (!Players.IsValidIndex(Pi)) return;
	FHxPlayer& P = Players[Pi];
	if (P.Hand.Num() <= 2 && !P.bKnocked) { P.bKnocked = true; Say(P.Name + TEXT(" knocks! 👊")); }
}

void FHeatabixGame::EndTurn(int32 Pi, int32 Steps)
{
	bDrew = false;
	Cur = NextIdx(Pi, Steps);
}

int32 FHeatabixGame::BestSuitFor(int32 Pi) const
{
	int32 Cnt[4] = { 0, 0, 0, 0 };
	for (const FHxCard& C : Players[Pi].Hand) if (C.Suit >= 0) Cnt[C.Suit]++;
	int32 Best = 0;
	for (int32 s = 1; s < 4; s++) if (Cnt[s] > Cnt[Best]) Best = s;
	return Best;
}

void FHeatabixGame::BotMove(int32 Pi)
{
	if (Winner >= 0 || Pi != Cur) return;
	FHxPlayer& P = Players[Pi];
	if (P.Hand.Num() == 2 && !P.bKnocked && FMath::FRand() < 0.9f) Knock(Pi);
	const int32 NextCards = Players[NextIdx(Pi)].Hand.Num();
	int32 BestI = -1, BestS = -100000;
	for (int32 i = 0; i < P.Hand.Num(); i++)
	{
		const FHxCard& C = P.Hand[i];
		if (!Legal(Pi, C)) continue;
		int32 S = 0;
		if (Heat > 0)
		{
			S = C.Rank == 2 ? 30 : C.Rank == 8 ? 25 : C.Rank == 1 ? 20 : 10; // spaar de Joker
		}
		else
		{
			if (C.Rank == 7 || C.Rank == 13) S += 40;             // nog een keer spelen
			if (!C.IsHeat() && C.Rank != 11) S += 20;            // gewone kaarten eerst
			if (C.IsHeat()) S += NextCards <= 2 ? 50 : -25;      // Heat alleen als de volgende bijna wint
			if (C.Rank == 11) S -= 10;                           // Boer bewaren
			if (C.Rank == 8 && NextCards <= 2) S += 35;          // sla wie bijna wint over
		}
		S += FMath::RandRange(0, 5);
		if (S > BestS) { BestS = S; BestI = i; }
	}
	if (BestI >= 0) { Play(Pi, BestI, -1); return; }
	DrawOrTakeHeat(Pi);
	if (Cur == Pi && Winner < 0 && bDrew) // getrokken kaart past: speel hem
	{
		for (int32 i = 0; i < P.Hand.Num(); i++) if (Legal(Pi, P.Hand[i])) { Play(Pi, i, -1); return; }
		Pass(Pi);
	}
}
