#include "HeatabixGameMode.h"
#include "HeatabixTable.h"
#include "HeatabixHUD.h"
#include "HeatabixPlayerController.h"
#include "Engine/World.h"
#include "TimerManager.h"
#include "GameFramework/PlayerController.h"

AHeatabixGameMode::AHeatabixGameMode()
{
	HUDClass = AHeatabixHUD::StaticClass();
	PlayerControllerClass = AHeatabixPlayerController::StaticClass();
	DefaultPawnClass = nullptr;
}

void AHeatabixGameMode::StartPlay()
{
	Super::StartPlay();
	FActorSpawnParameters SP;
	SP.SpawnCollisionHandlingOverride = ESpawnActorCollisionHandlingMethod::AlwaysSpawn;
	Table = GetWorld()->SpawnActor<AHeatabixTable>(AHeatabixTable::StaticClass(), FVector(0.f, 0.f, 2000.f), FRotator::ZeroRotator, SP);
	if (APlayerController* PC = GetWorld()->GetFirstPlayerController())
	{
		if (Table) PC->SetViewTarget(Table);
	}
	NewGame();
	FTimerHandle ViewT; // nog een keer na het inloggen, zodat de tafelcamera zeker het beeld is
	GetWorldTimerManager().SetTimer(ViewT, FTimerDelegate::CreateWeakLambda(this, [this]() { if (APlayerController* P = GetWorld()->GetFirstPlayerController()) { if (Table) P->SetViewTarget(Table); } }), 0.3f, false);
	GetWorldTimerManager().SetTimer(BotTimer, this, &AHeatabixGameMode::BotTick, BotDelay, true);
}

void AHeatabixGameMode::NewGame()
{
	TArray<FString> Names;
	Names.Add(TEXT("You"));
	const TCHAR* BotNames[] = { TEXT("Mopa"), TEXT("Yeto"), TEXT("Vekk"), TEXT("Boesko"), TEXT("Jerra"), TEXT("Foega"), TEXT("Surez") };
	for (int32 i = 0; i < FMath::Clamp(NumBots, 1, 7); i++) Names.Add(BotNames[i]);
	Me = 0; PendingJack = -1;
	Game.NewGame(Names, Me);
	Refresh();
}

void AHeatabixGameMode::BotTick()
{
	if (Game.Winner >= 0) return;
	if (Game.Players.IsValidIndex(Game.Cur) && Game.Players[Game.Cur].bBot)
	{
		Game.BotMove(Game.Cur);
		Refresh();
	}
}

void AHeatabixGameMode::HumanPlay(int32 HandIndex)
{
	if (Game.Winner >= 0 || Game.Cur != Me || !Game.Players[Me].Hand.IsValidIndex(HandIndex)) return;
	const FHxCard& C = Game.Players[Me].Hand[HandIndex];
	if (!Game.Legal(Me, C)) return;
	if (C.Rank == 11 && Game.Heat == 0) { PendingJack = HandIndex; return; } // eerst symbool kiezen
	Game.Play(Me, HandIndex, -1);
	Refresh();
}

void AHeatabixGameMode::HumanChooseSuit(int32 Suit)
{
	if (PendingJack < 0) return;
	const int32 Idx = PendingJack; PendingJack = -1;
	Game.Play(Me, Idx, Suit);
	Refresh();
}

void AHeatabixGameMode::HumanDraw()
{
	if (Game.Winner >= 0 || Game.Cur != Me) return;
	PendingJack = -1;
	Game.DrawOrTakeHeat(Me);
	Refresh();
}

void AHeatabixGameMode::HumanKnock()
{
	Game.Knock(Me);
	Refresh();
}

void AHeatabixGameMode::Refresh()
{
	if (Table) Table->RefreshFrom(Game, Me);
}
