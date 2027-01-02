#include "HeatabixHUD.h"
#include "HeatabixGameMode.h"
#include "Engine/Canvas.h"
#include "Engine/Engine.h"
#include "Engine/Font.h"
#include "Engine/World.h"

static AHeatabixGameMode* HxGM(const AActor* A)
{
	return A && A->GetWorld() ? A->GetWorld()->GetAuthGameMode<AHeatabixGameMode>() : nullptr;
}

void AHeatabixHUD::Button(const FString& Label, float X, float Y, float W, float H, const FLinearColor& Bg, FName Id)
{
	DrawRect(Bg, X, Y, W, H);
	DrawRect(FLinearColor(1.f, 0.82f, 0.4f, 0.9f), X, Y, W, 2.f);
	UFont* F = GEngine ? GEngine->GetMediumFont() : nullptr;
	float TW = 0.f, TH = 0.f; GetTextSize(Label, TW, TH, F, 1.2f);
	DrawText(Label, FLinearColor::White, X + (W - TW) * 0.5f, Y + (H - TH) * 0.5f, F, 1.2f);
	AddHitBox(FVector2D(X, Y), FVector2D(W, H), Id, true);
}

void AHeatabixHUD::DrawHUD()
{
	Super::DrawHUD();
	AHeatabixGameMode* GM = HxGM(this);
	if (!GM || !Canvas) return;
	const FHeatabixGame& G = GM->Game;
	if (!G.Players.IsValidIndex(GM->Me)) return;
	const float SW = Canvas->ClipX, SH = Canvas->ClipY;
	UFont* Big = GEngine ? GEngine->GetLargeFont() : nullptr;
	UFont* Med = GEngine ? GEngine->GetMediumFont() : nullptr;

	// bovenbalk
	DrawRect(FLinearColor(0.03f, 0.01f, 0.05f, 0.75f), 0, 0, SW, 46);
	DrawText(TEXT("HEATABIX"), FLinearColor(1.f, 0.55f, 0.15f), 16, 10, Big, 1.2f);
	FString Status;
	if (G.Winner >= 0) Status = G.Players[G.Winner].Name + TEXT(" wins!");
	else if (G.Cur == GM->Me) Status = G.Heat > 0 ? FString::Printf(TEXT("YOUR TURN — defend the Heat (%d): 2, Joker, Ace or 8 — or take it"), G.Heat) : FString(TEXT("YOUR TURN"));
	else Status = G.Players[G.Cur].Name + TEXT(" is up…");
	DrawText(Status, G.Cur == GM->Me && G.Winner < 0 ? FLinearColor(1.f, 0.82f, 0.4f) : FLinearColor::White, 190, 13, Med, 1.3f);

	// spelverloop (rechtsboven)
	const int32 Lines = FMath::Min(8, G.Log.Num());
	DrawRect(FLinearColor(0.f, 0.f, 0.f, 0.5f), SW - 470, 56, 460, 24 + Lines * 22);
	for (int32 i = 0; i < Lines; i++)
		DrawText(G.Log[i], i == 0 ? FLinearColor(1.f, 0.9f, 0.6f) : FLinearColor(0.85f, 0.85f, 0.85f, 1.f - i * 0.08f), SW - 458, 66 + i * 22, Med, 1.0f);

	// jouw hand
	const TArray<FHxCard>& Hand = G.Players[GM->Me].Hand;
	const int32 N = Hand.Num();
	const float CW = FMath::Clamp((SW - 60.f) / FMath::Max(1, N), 46.f, 96.f), CH = CW * 1.42f;
	const float Total = CW * N, X0 = (SW - Total) * 0.5f, Y0 = SH - CH - 24.f;
	for (int32 i = 0; i < N; i++)
	{
		const FHxCard& C = Hand[i];
		const bool bOk = G.Cur == GM->Me && G.Winner < 0 && G.Legal(GM->Me, C);
		const float X = X0 + i * CW, Y = Y0 - (bOk ? 18.f : 0.f);
		DrawRect(bOk ? FLinearColor(1.f, 0.82f, 0.4f) : FLinearColor(0.2f, 0.2f, 0.2f), X + 2, Y - 2, CW - 4, CH + 4);
		DrawRect(C.IsJoker() ? FLinearColor(0.32f, 0.08f, 0.45f) : FLinearColor(0.97f, 0.95f, 0.9f), X + 4, Y, CW - 8, CH);
		const FLinearColor Ink = C.IsJoker() ? FLinearColor(0.9f, 0.75f, 1.f) : (C.IsRed() ? FLinearColor(0.85f, 0.1f, 0.1f) : FLinearColor(0.05f, 0.05f, 0.05f));
		DrawText(C.IsJoker() ? FString(TEXT("JK")) : FHeatabixGame::RankName(C.Rank), Ink, X + 10, Y + 6, Big, CW / 60.f);
		DrawText(C.IsJoker() ? FString(TEXT("+5")) : FHeatabixGame::SuitName(C.Suit), Ink, X + 10, Y + CH - 26, Med, FMath::Min(1.f, CW / 80.f));
		AddHitBox(FVector2D(X, Y), FVector2D(CW, CH + 18), FName(*FString::Printf(TEXT("card_%d"), i)), true);
	}

	// knoppen
	const float BY = Y0 - 80.f;
	if (G.Winner < 0 && G.Cur == GM->Me)
	{
		const FString DrawLbl = G.Heat > 0 ? FString::Printf(TEXT("Take the Heat (%d)"), G.Heat) : (G.bDrew ? FString(TEXT("Pass")) : FString(TEXT("Extra Card")));
		Button(DrawLbl, SW * 0.5f - 250, BY, 240, 48, FLinearColor(0.45f, 0.08f, 0.08f, 0.9f), TEXT("draw"));
	}
	if (N <= 2 && !G.Players[GM->Me].bKnocked && G.Winner < 0)
		Button(TEXT("Knock"), SW * 0.5f + 10, BY, 240, 48, FLinearColor(0.1f, 0.3f, 0.55f, 0.9f), TEXT("knock"));
	if (G.Winner >= 0)
		Button(TEXT("New game"), SW * 0.5f - 120, SH * 0.42f, 240, 56, FLinearColor(0.6f, 0.3f, 0.05f, 0.95f), TEXT("new"));

	// symbool kiezen na een Boer
	if (GM->PendingJack >= 0)
	{
		DrawRect(FLinearColor(0.f, 0.f, 0.f, 0.7f), SW * 0.5f - 300, SH * 0.35f, 600, 130);
		DrawText(TEXT("Jack — choose the new suit"), FLinearColor(1.f, 0.82f, 0.4f), SW * 0.5f - 280, SH * 0.35f + 10, Med, 1.3f);
		for (int32 s = 0; s < 4; s++)
			Button(FHeatabixGame::SuitName(s), SW * 0.5f - 290 + s * 146, SH * 0.35f + 56, 136, 56, s >= 2 ? FLinearColor(0.6f, 0.08f, 0.1f, 0.95f) : FLinearColor(0.12f, 0.12f, 0.15f, 0.95f), FName(*FString::Printf(TEXT("suit_%d"), s)));
	}
}

void AHeatabixHUD::NotifyHitBoxClick_Implementation(FName BoxName)
{
	Super::NotifyHitBoxClick_Implementation(BoxName);
	AHeatabixGameMode* GM = HxGM(this);
	if (!GM) return;
	const FString S = BoxName.ToString();
	if (S.StartsWith(TEXT("card_"))) { GM->HumanPlay(FCString::Atoi(*S.RightChop(5))); return; }
	if (S.StartsWith(TEXT("suit_"))) { GM->HumanChooseSuit(FCString::Atoi(*S.RightChop(5))); return; }
	if (S == TEXT("draw")) { GM->HumanDraw(); return; }
	if (S == TEXT("knock")) { GM->HumanKnock(); return; }
	if (S == TEXT("new")) { GM->NewGame(); return; }
}
