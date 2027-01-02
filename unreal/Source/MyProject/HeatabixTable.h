#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "HeatabixRules.h"
#include "HeatabixTable.generated.h"

class UStaticMeshComponent;
class UTextRenderComponent;
class UCameraComponent;
class UPointLightComponent;
class UMaterialInterface;
class UStaticMesh;

// De 3D-speeltafel: vilt, speeldeck, maindeck, spelers rondom en de Heat-teller.
UCLASS()
class MYPROJECT_API AHeatabixTable : public AActor
{
	GENERATED_BODY()
public:
	AHeatabixTable();
	void RefreshFrom(const FHeatabixGame& G, int32 Me);

protected:
	UPROPERTY(VisibleAnywhere) TObjectPtr<USceneComponent> Root;
	UPROPERTY(VisibleAnywhere) TObjectPtr<UStaticMeshComponent> Felt;
	UPROPERTY(VisibleAnywhere) TObjectPtr<UStaticMeshComponent> Rim;
	UPROPERTY(VisibleAnywhere) TObjectPtr<UStaticMeshComponent> PileCard;
	UPROPERTY(VisibleAnywhere) TObjectPtr<UStaticMeshComponent> DeckCard;
	UPROPERTY(VisibleAnywhere) TObjectPtr<UTextRenderComponent> PileText;
	UPROPERTY(VisibleAnywhere) TObjectPtr<UTextRenderComponent> DeckText;
	UPROPERTY(VisibleAnywhere) TObjectPtr<UTextRenderComponent> HeatText;
	UPROPERTY(VisibleAnywhere) TObjectPtr<UTextRenderComponent> InfoText;
	UPROPERTY(VisibleAnywhere) TObjectPtr<UCameraComponent> Camera;
	UPROPERTY(VisibleAnywhere) TObjectPtr<UPointLightComponent> Light;

	UPROPERTY() TObjectPtr<UStaticMesh> CubeMesh;
	UPROPERTY() TObjectPtr<UStaticMesh> CylMesh;
	UPROPERTY() TObjectPtr<UMaterialInterface> BaseMat;

	UPROPERTY() TArray<TObjectPtr<UStaticMeshComponent>> SeatPads;
	UPROPERTY() TArray<TObjectPtr<UStaticMeshComponent>> SeatGlow;
	UPROPERTY() TArray<TObjectPtr<UTextRenderComponent>> SeatTexts;

	void Tint(UStaticMeshComponent* M, const FLinearColor& C);
	void FaceCamera(UTextRenderComponent* T);
	void EnsureSeats(int32 N);
	FVector SeatPos(int32 I, int32 N, int32 Me) const;
};
