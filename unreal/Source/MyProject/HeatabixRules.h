// Heatabix — spelregels (basis uit de testgame, v1 voor Unreal)
// Kaarten: 8 x 52 + 16 Jokers, 7 kaarten per speler.
// Leggen: zelfde symbool of cijfer · Joker en Boer (Jack) mogen altijd.
// 2 = Heat +2 · Joker = Heat +5 · Ace = rotatie om · 8 = volgende slaat over · 7 / Heer = nog een keer · Boer = kies symbool.
// Heat: verdedigen met 2, Joker, Ace (Heat gaat de andere kant op) of 8 (Heat slaat iemand over), anders pak je de Heat.
// Kloppen: ga je naar 1 kaart zonder te kloppen, dan pak je 2 strafkaarten (voorstel).
#pragma once

#include "CoreMinimal.h"

struct FHxCard
{
	int32 Rank = 0;  // 0 = Joker, 1 = Ace ... 11 = Jack, 12 = Queen, 13 = King
	int32 Suit = -1; // 0 Spades, 1 Clubs, 2 Hearts, 3 Diamonds, -1 = geen
	int32 Id = 0;
	bool IsJoker() const { return Rank == 0; }
	bool IsHeat() const { return Rank == 0 || Rank == 2; }
	int32 HeatValue() const { return Rank == 0 ? 5 : (Rank == 2 ? 2 : 0); }
	FString Label() const;
	FString ShortLabel() const;
	bool IsRed() const { return Suit == 2 || Suit == 3; }
};

struct FHxPlayer
{
	FString Name;
	bool bBot = true;
	TArray<FHxCard> Hand;
	bool bKnocked = false;
};

class FHeatabixGame
{
public:
	TArray<FHxPlayer> Players;
	TArray<FHxCard> Deck;
	TArray<FHxCard> Pile;
	int32 Cur = 0;
	int32 Dir = 1;
	int32 Heat = 0;
	int32 CurSuit = -1;
	bool bFree = true;
	bool bDrew = false;      // heeft de huidige speler deze beurt al een Extra Card gepakt?
	int32 Winner = -1;
	TArray<FString> Log;     // nieuwste bovenaan

	static FString SuitName(int32 S);
	static FString RankName(int32 R);

	void NewGame(const TArray<FString>& Names, int32 HumanIndex);
	bool Legal(int32 Pi, const FHxCard& C) const;
	bool HasLegal(int32 Pi) const;
	// Speel kaart (index in hand). ChosenSuit is nodig bij een Boer (0..3).
	bool Play(int32 Pi, int32 HandIndex, int32 ChosenSuit = -1);
	// Extra Card pakken, of de Heat pakken als er Heat staat.
	void DrawOrTakeHeat(int32 Pi);
	// Na een Extra Card: beurt doorgeven.
	void Pass(int32 Pi);
	void Knock(int32 Pi);
	// Bot doet één zet.
	void BotMove(int32 Pi);
	const FHxCard* Top() const { return Pile.Num() ? &Pile.Last() : nullptr; }
	int32 NextIdx(int32 From, int32 Steps = 1) const;

private:
	int32 NextId = 0;
	void Say(const FString& S);
	FHxCard DrawOne();
	void EndTurn(int32 Pi, int32 Steps);
	int32 BestSuitFor(int32 Pi) const;
};
