#pragma once

#include "CoreMinimal.h"
#include "GameFramework/HUD.h"
#include "HeatabixHUD.generated.h"

// Het scherm: jouw hand onderin (tik = spelen), knoppen, symboolkeuze bij een Boer en het spelverloop.
UCLASS()
class MYPROJECT_API AHeatabixHUD : public AHUD
{
	GENERATED_BODY()
public:
	virtual void DrawHUD() override;
	virtual void NotifyHitBoxClick_Implementation(FName BoxName) override;

private:
	void Button(const FString& Label, float X, float Y, float W, float H, const FLinearColor& Bg, FName Id);
};
