#pragma once

#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "HeatabixRules.h"
#include "HeatabixGameMode.generated.h"

class AHeatabixTable;

UCLASS()
class MYPROJECT_API AHeatabixGameMode : public AGameModeBase
{
	GENERATED_BODY()
public:
	AHeatabixGameMode();
	virtual void StartPlay() override;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Heatabix")
	int32 NumBots = 3;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Heatabix")
	float BotDelay = 0.9f;

	FHeatabixGame Game;
	int32 Me = 0;
	int32 PendingJack = -1; // hand-index van een Boer die op een symboolkeuze wacht

	void NewGame();
	void HumanPlay(int32 HandIndex);
	void HumanChooseSuit(int32 Suit);
	void HumanDraw();
	void HumanKnock();
	void Refresh();

private:
	UPROPERTY()
	TObjectPtr<AHeatabixTable> Table;
	FTimerHandle BotTimer;
	void BotTick();
};
