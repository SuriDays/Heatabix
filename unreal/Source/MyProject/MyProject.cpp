#include "MyProject.h"
#include "Modules/ModuleManager.h"
#include "GameMapsSettings.h"

class FHeatabixModule : public FDefaultGameModuleImpl
{
public:
	virtual void StartupModule() override
	{
		// Heatabix start automatisch: elke map zonder eigen GameMode gebruikt de Heatabix GameMode
		UGameMapsSettings::SetGlobalDefaultGameMode(TEXT("/Script/MyProject.HeatabixGameMode"));
	}
};

IMPLEMENT_PRIMARY_GAME_MODULE(FHeatabixModule, MyProject, "MyProject");
